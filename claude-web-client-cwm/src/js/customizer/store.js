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

const cache = new Map();
const listeners = new Set();
let backend = null;
let channel = null;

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
        async put(key, value) { await wrap(tx("readwrite").put(value, key)); },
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
        async put(key, value) { localStorage.setItem(LS_PREFIX + key, JSON.stringify(value)); },
        async del(key) { localStorage.removeItem(LS_PREFIX + key); }
    };
}

// ---------- Backend: chỉ bộ nhớ (cuối cùng) ----------
function memoryBackend() {
    return { name: "memory", async loadAll() { return new Map(); }, async load() { return undefined; }, async put() {}, async del() {} };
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
        }
    }
    if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("cwx-customizer");
        channel.onmessage = onRemoteChange;
    }
}

function emit(changes) {
    if (!Object.keys(changes).length) return;
    // Bất đồng bộ như chrome.storage.onChanged, để người ghi không bị gọi lại ngay giữa lúc đang ghi.
    Promise.resolve().then(function () {
        for (const fn of [...listeners]) {
            try { fn(changes); } catch (error) { console.error("[customizer] listener failed:", error); }
        }
    });
}

async function onRemoteChange(event) {
    const keys = Array.isArray(event.data && event.data.keys) ? event.data.keys : [];
    const changes = {};
    for (const key of keys) {
        let value;
        try { value = await backend.load(key); } catch { continue; }
        const oldValue = cache.get(key);
        if (value === undefined) cache.delete(key);
        else cache.set(key, value);
        if (JSON.stringify(oldValue) !== JSON.stringify(value)) changes[key] = { oldValue, newValue: clone(value) };
    }
    emit(changes);
}

const ready = init();

export const store = {
    ready,

    // keys: chuỗi, mảng chuỗi, hoặc null (lấy hết). Trả về { khoá: giá trị } (khoá chưa có thì bỏ qua).
    async get(keys) {
        await ready;
        const list = keys == null ? [...cache.keys()] : Array.isArray(keys) ? keys : [keys];
        const out = {};
        for (const k of list) if (cache.has(k)) out[k] = clone(cache.get(k));
        return out;
    },

    // persist: false cho dữ liệu chỉ cần phát sự kiện, không cần lưu lại (tông nền đã nhận diện, lệnh phím tắt).
    async set(items, { persist = true } = {}) {
        await ready;
        const changes = {};
        const written = [];
        for (const [key, value] of Object.entries(items)) {
            const copy = clone(value);
            const oldValue = cache.get(key);
            cache.set(key, copy);
            changes[key] = { oldValue, newValue: clone(copy) };
            if (persist) written.push([key, copy]);
        }
        emit(changes);
        if (!written.length) return;
        try {
            for (const [key, value] of written) await backend.put(key, value);
            if (channel) channel.postMessage({ keys: written.map(([k]) => k) });
        } catch (error) {
            // Hết dung lượng hoặc bị chặn: giữ trong bộ nhớ của phiên này, báo lỗi để người dùng biết.
            console.error("[customizer] Could not save settings:", error);
            window.dispatchEvent(new CustomEvent("cwx:save-error", { detail: error }));
        }
    },

    async remove(keys) {
        await ready;
        const list = Array.isArray(keys) ? keys : [keys];
        const changes = {};
        for (const key of list) {
            if (!cache.has(key)) continue;
            changes[key] = { oldValue: cache.get(key), newValue: undefined };
            cache.delete(key);
            try { await backend.del(key); } catch { /* bỏ qua */ }
        }
        emit(changes);
        if (channel && list.length) channel.postMessage({ keys: list });
    },

    onChanged(fn) {
        listeners.add(fn);
        return function off() { listeners.delete(fn); };
    }
};
