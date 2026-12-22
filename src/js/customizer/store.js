// Lưu trữ cho phần tuỳ chỉnh giao diện, thay cho chrome.storage.local của extension.
//
// - Dữ liệu nằm trong IndexedDB (ảnh nền, ảnh tải lên và hồ sơ là data URL, dễ vượt 5MB của localStorage).
//   Nếu IndexedDB không dùng được (một số chế độ riêng tư) thì lùi về localStorage, cuối cùng là bộ nhớ tạm.
// - Toàn bộ dữ liệu được nạp vào bộ nhớ một lần lúc khởi động, nên get() trả về ngay từ cache.
// - onChanged() có cùng dạng với chrome.storage.onChanged: fn({ khoá: { oldValue, newValue } }).
//   Được gọi cả với thay đổi do chính tab này ghi và thay đổi từ tab khác (BroadcastChannel).

const DB_NAME = "cwx-customizer";
const STORE_NAME = "kv";
const LS_PREFIX = "cwx:";
const DEFAULT_SCOPE = "anonymous";
const SCOPE_SEPARATOR = "::";
const SCOPE_SETTINGS_KEYS = ["cwx", "cwx_meta", "cwx_gallery", "cwx_profiles"];

const cache = new Map();
const listeners = new Set();
let backend = null;
let channel = null;
let activeScope = DEFAULT_SCOPE;
let scopeReady = Promise.resolve();
let scopeVersion = 0;

function scopedKey(key, scope = activeScope) {
    return `${scope}${SCOPE_SEPARATOR}${key}`;
}

function normalizeScope(scope) {
    if (typeof scope !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(scope)) {
        throw new TypeError("Customizer scope must be a non-empty identifier.");
    }
    return scope;
}

async function waitForStore() {
    await ready;
    await scopeReady;
}

const clone = (v) => {
    if (v === undefined) return v;
    try {
        return structuredClone(v);
    } catch {
        return JSON.parse(JSON.stringify(v));
    }
};

// ---------- Backend: IndexedDB ----------
function openIdb() {
    return new Promise(function (resolve, reject) {
        if (typeof indexedDB === "undefined") {
            reject(new Error("IndexedDB unavailable"));
            return;
        }
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function () {
            req.result.createObjectStore(STORE_NAME);
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
        req.onblocked = function () { reject(new Error("IndexedDB blocked")); };
    });
}

function idbBackend(db) {
    const tx = (mode) => db.transaction(STORE_NAME, mode).objectStore(STORE_NAME);
    const wrap = (req) => new Promise(function (resolve, reject) {
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
    });
    return {
        name: "indexeddb",
        async loadAll() {
            const out = new Map();
            await new Promise(function (resolve, reject) {
                const req = tx("readonly").openCursor();
                req.onsuccess = function () {
                    const cur = req.result;
                    if (cur) {
                        out.set(String(cur.key), cur.value);
                        cur.continue();
                    } else resolve();
                };
                req.onerror = function () { reject(req.error); };
            });
            return out;
        },
        async load(key) { return wrap(tx("readonly").get(key)); },
        async put(key, value) {
            await this.putMany([[key, value]]);
        },
        async putMany(entries) {
            await new Promise(function (resolve, reject) {
                const transaction = db.transaction(STORE_NAME, "readwrite");
                const objectStore = transaction.objectStore(STORE_NAME);
                transaction.oncomplete = resolve;
                transaction.onabort = function () { reject(transaction.error || new Error("IndexedDB transaction aborted")); };
                transaction.onerror = function () { reject(transaction.error || new Error("IndexedDB transaction failed")); };
                try {
                    for (const [key, value] of entries) objectStore.put(value, key);
                } catch (error) {
                    try { transaction.abort(); } catch { /* transaction may already be inactive */ }
                    reject(error);
                }
            });
        },
        async del(key) { await wrap(tx("readwrite").delete(key)); }
    };
}

// ---------- Backend: localStorage (dự phòng) ----------
function lsBackend() {
    return {
        name: "localstorage",
        async loadAll() {
            const out = new Map();
            for (let i = 0; i < localStorage.length; i += 1) {
                const k = localStorage.key(i);
                if (!k || !k.startsWith(LS_PREFIX)) continue;
                try { out.set(k.slice(LS_PREFIX.length), JSON.parse(localStorage.getItem(k))); } catch { /* bỏ qua mục hỏng */ }
            }
            return out;
        },
        async load(key) {
            try { return JSON.parse(localStorage.getItem(LS_PREFIX + key)); } catch { return undefined; }
        },
        async put(key, value) {
            await this.putMany([[key, value]]);
        },
        async putMany(entries) {
            const previous = entries.map(([key]) => [key, localStorage.getItem(LS_PREFIX + key)]);
            try {
                for (const [key, value] of entries) {
                    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
                }
            } catch (error) {
                for (const [key, value] of previous) {
                    try {
                        if (value === null) localStorage.removeItem(LS_PREFIX + key);
                        else localStorage.setItem(LS_PREFIX + key, value);
                    } catch (rollbackError) {
                        console.error("[customizer] Could not roll back localStorage write:", rollbackError);
                    }
                }
                throw error;
            }
        },
        async del(key) { localStorage.removeItem(LS_PREFIX + key); }
    };
}

// ---------- Backend: chỉ bộ nhớ (cuối cùng) ----------
function memoryBackend() {
    return {
        name: "memory",
        async loadAll() { return new Map(); },
        async load() { return undefined; },
        async put() { throw new Error("Persistent storage is unavailable."); },
        async putMany() { throw new Error("Persistent storage is unavailable."); },
        async del() {}
    };
}

async function init() {
    try {
        backend = idbBackend(await openIdb());
        // Thử ghi một lần để chắc chắn IndexedDB dùng được (Firefox chế độ riêng tư mở được nhưng ghi lỗi).
        await backend.put("__probe", 1);
        await backend.del("__probe");
    } catch {
        try {
            localStorage.setItem(LS_PREFIX + "__probe", "1");
            localStorage.removeItem(LS_PREFIX + "__probe");
            backend = lsBackend();
        } catch {
            backend = memoryBackend();
        }
    }
    if (backend.name !== "memory") {
        try {
            for (const [k, v] of await backend.loadAll()) cache.set(k, v);
        } catch (error) {
            console.warn("[customizer] Could not read saved settings:", error);
            throw error;
        }
    }
    if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("cwx-customizer");
        channel.onmessage = onRemoteChange;
    }
}

function emit(changes, metadata = {}) {
    if (!Object.keys(changes).length) return;
    // Bất đồng bộ như chrome.storage.onChanged, để người ghi không bị gọi lại ngay giữa lúc đang ghi.
    Promise.resolve().then(function () {
        for (const fn of [...listeners]) {
            try { fn(changes, metadata); } catch (error) { console.error("[customizer] listener failed:", error); }
        }
    });
}

async function onRemoteChange(event) {
    const keys = Array.isArray(event.data && event.data.keys) ? event.data.keys : [];
    const scope = activeScope;
    const prefix = `${scope}${SCOPE_SEPARATOR}`;
    const changes = {};
    for (const key of keys) {
        if (typeof key !== "string" || !key.startsWith(prefix)) continue;
        let value;
        try {
            value = await backend.load(key);
        } catch (error) {
            console.error("[customizer] Could not read a change from another tab:", error);
            continue;
        }
        const oldValue = cache.get(key);
        if (value === undefined) cache.delete(key);
        else cache.set(key, value);
        const logicalKey = key.slice(prefix.length);
        if (JSON.stringify(oldValue) !== JSON.stringify(value)) {
            changes[logicalKey] = { oldValue, newValue: clone(value) };
        }
    }
    if (scope === activeScope) emit(changes, { remote: true, scopeId: scope });
}

const ready = init();

export const store = {
    ready,

    // keys: chuỗi, mảng chuỗi, hoặc null (lấy hết). Trả về { khoá: giá trị } (khoá chưa có thì bỏ qua).
    async get(keys) {
        await waitForStore();
        const scope = activeScope;
        const prefix = `${scope}${SCOPE_SEPARATOR}`;
        const list = keys == null
            ? [...cache.keys()].filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length))
            : Array.isArray(keys) ? keys : [keys];
        const out = {};
        for (const k of list) {
            const key = scopedKey(k, scope);
            if (cache.has(key)) out[k] = clone(cache.get(key));
        }
        return out;
    },

    // persist: false cho dữ liệu chỉ cần phát sự kiện, không cần lưu lại (tông nền đã nhận diện, lệnh phím tắt).
    async set(items, { persist = true, scopeId } = {}) {
        await waitForStore();
        const scope = activeScope;
        if (scopeId !== undefined && scopeId !== scope) {
            throw new Error("The active Customizer scope changed before the settings could be saved.");
        }
        const changes = {};
        const written = [];
        for (const [key, value] of Object.entries(items)) {
            const copy = clone(value);
            const storageKey = scopedKey(key, scope);
            if (persist) written.push([storageKey, copy, key]);
            else {
                const oldValue = cache.get(storageKey);
                cache.set(storageKey, copy);
                changes[key] = { oldValue, newValue: clone(copy) };
            }
        }
        if (!written.length) {
            if (scope === activeScope) emit(changes, { scopeId: scope });
            return;
        }
        try {
            const entries = written.map(([key, value]) => [key, value]);
            if (backend.putMany) await backend.putMany(entries);
            else for (const [key, value] of entries) await backend.put(key, value);
            for (const [key, copy, logicalKey] of written) {
                const oldValue = cache.get(key);
                cache.set(key, copy);
                changes[logicalKey] = { oldValue, newValue: clone(copy) };
            }
            if (channel) channel.postMessage({ keys: written.map(([key]) => key) });
        } catch (error) {
            console.error("[customizer] Could not save settings:", error);
            window.dispatchEvent(new CustomEvent("cwx:save-error", { detail: error }));
            throw error;
        }
        if (scope === activeScope && Object.keys(changes).length) emit(changes, { scopeId: scope });
    },

    async remove(keys) {
        await waitForStore();
        const scope = activeScope;
        const list = Array.isArray(keys) ? keys : [keys];
        const changes = {};
        for (const logicalKey of list) {
            const key = scopedKey(logicalKey, scope);
            if (!cache.has(key)) continue;
            const oldValue = cache.get(key);
            try {
                await backend.del(key);
            } catch (error) {
                console.error("[customizer] Could not remove saved settings:", error);
                throw error;
            }
            cache.delete(key);
            changes[logicalKey] = { oldValue, newValue: undefined };
        }
        if (scope === activeScope) emit(changes, { scopeId: scope });
        if (channel && list.length) channel.postMessage({ keys: list.map((key) => scopedKey(key, scope)) });
    },

    setScope(scope) {
        const nextScope = normalizeScope(scope);
        if (nextScope === activeScope) return scopeReady;

        const previousScope = activeScope;
        activeScope = nextScope;
        const version = ++scopeVersion;
        scopeReady = (async () => {
            await ready;
            const changes = {};
            for (const key of SCOPE_SETTINGS_KEYS) {
                const oldValue = cache.get(scopedKey(key, previousScope));
                const newValue = cache.get(scopedKey(key, nextScope));
                changes[key] = { oldValue: clone(oldValue), newValue: clone(newValue) };
            }
            if (version === scopeVersion) {
                emit(changes, { scopeChanged: true, scopeId: nextScope });
            }
        })();
        return scopeReady;
    },

    getScope() {
        return activeScope;
    },

    onChanged(fn) {
        listeners.add(fn);
        return function off() { listeners.delete(fn); };
    }
};
