// Bảng tuỳ chỉnh giao diện (chuyển từ popup của extension): ngăn kéo bên phải, áp dụng ngay khi chỉnh.
import {
  CWX_DEFAULTS,
  CWX_EVENTS,
  CWX_GREET_TOPICS,
  CWX_HEX,
  CWX_ICON_ORANGE,
  CWX_KEY,
  CWX_META,
  CWX_PROFILES,
  CWX_PROFILE_SKIP,
  CWX_THEMES,
  CWX_TOPIC_GROUPS,
  CWX_USERGAL,
  CWX_WEBFONTS,
  cwxAccentColor,
  cwxBgPos,
  cwxBgUrl,
  cwxBuildCSS,
  cwxDimInfo,
  cwxGreeting,
  cwxIconSvg,
  cwxImgDims,
  cwxIsImg,
  cwxIsVideo,
  cwxLoad,
  cwxResolveTone,
  cwxThemeKey
} from "./data.js";
import { store } from "./store.js";
import { PANEL_HTML } from "./panel-template.js";

export function initPanel(engine) {
const panel = document.createElement("aside");
panel.id = "cwxPanel";
panel.dataset.state = "closed";
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-label", "Tuỳ chỉnh giao diện");
panel.setAttribute("aria-hidden", "true");
panel.innerHTML = PANEL_HTML;
document.body.appendChild(panel);

const $ = (sel, r = panel) => r.querySelector(sel);
const $$ = (sel, r = panel) => [...r.querySelectorAll(sel)];

const COLOR_FALLBACK = { accentSingle: "#24272f", greetIconColor: "#d97757", extColor: "#c96442", userBubble: "#f0eee6", aiBubble: "#f0eee6", textColor: "#1f1e1d", bgColor: "#1f2937", bgColor2: "#4f46e5" };
const IMG_DEFAULTS = { imgBright: 100, imgContrast: 100, imgSat: 100, imgHue: 0, imgGray: 0 };
const TABS = ["bg", "panel", "greet", "profile"];
const cloneDraft = (value) => {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
};

function loadSettings(raw, fallbackTheme = CWX_DEFAULTS.appTheme) {
  const settings = cloneDraft(cwxLoad(raw));
  if (!raw || (raw.appTheme !== "light" && raw.appTheme !== "dark")) {
    settings.appTheme = fallbackTheme === "light" || fallbackTheme === "dark"
      ? fallbackTheme
      : CWX_DEFAULTS.appTheme;
  }
  return settings;
}

let savedSettings = loadSettings();
let S = cloneDraft(cwxLoad(savedSettings));
let meta = null;
let tab = "bg";
let previewPick = Math.random(); // câu chào ngẫu nhiên đang xem thử, đồng bộ với trang qua greetNonce
let saving = false;
let loadError = null;
let settingsLoaded = false;
let pendingEnabledToggle = false;
let savedGallery = [];
let savedProfiles = [];

function previewDraft() {
  if (engine && typeof engine.preview === "function") engine.preview(cloneDraft(S), cloneDraft(userGal), cloneDraft(profiles));
}

function serializeDraft() {
  return JSON.stringify({ settings: S, gallery: userGal, profiles });
}

let baselineDraft = "";

function updateSaveStatus(message) {
  const status = $("#saveStatus");
  const saveButton = $("#saveChanges");
  const cancelButton = $("#cancelChanges");
  const closeButton = $("[data-cwx-close]");
  if (!status || !saveButton || !cancelButton) return;
  if (loadError) {
    status.textContent = "Không đọc được cài đặt đã lưu";
    status.dataset.state = "error";
  } else if (saving) {
    status.textContent = "Đang lưu...";
    status.dataset.state = "saving";
  } else if (serializeDraft() !== baselineDraft) {
    status.textContent = "Chưa lưu thay đổi";
    status.dataset.state = "dirty";
  } else {
    status.textContent = message || "Đã lưu";
    status.dataset.state = "saved";
  }
  saveButton.disabled = !!loadError || saving || serializeDraft() === baselineDraft;
  cancelButton.disabled = !!loadError || saving;
  if (closeButton) closeButton.disabled = saving;
  $$("[data-confirm]").forEach((button) => { button.disabled = saving; });
}

function save() {
  previewDraft();
  updateSaveStatus();
}

// Ô chọn chủ đề động, dựng từ CWX_THEMES trong shared.js.
function buildThemes() {
  const box = $("#themes");
  box.innerHTML = "";
  for (const [key, th] of Object.entries(CWX_THEMES)) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.cwxTheme = key;
    b.title = th.name + (th.tone === "light" ? " (nền sáng)" : " (nền tối)");
    b.style.background = th.preview || th.base;
    if (th.tone === "light") b.classList.add("light");
    const label = document.createElement("span");
    label.textContent = th.name;
    b.appendChild(label);
    box.appendChild(b);
  }
}

// Danh sách chủ đề lời chào, dựng từ CWX_GREET_TOPICS trong shared.js, gom theo nhóm (CWX_TOPIC_GROUPS).
function buildTopics() {
  const sel = $("#greetTopic");
  sel.innerHTML = "";
  const all = document.createElement("option");
  all.value = "all";
  all.textContent = "Tất cả chủ đề (trộn)";
  sel.appendChild(all);
  const used = new Set();
  const opt = (key) => {
    const o = document.createElement("option");
    o.value = key;
    o.textContent = CWX_GREET_TOPICS[key].name;
    used.add(key);
    return o;
  };
  for (const [group, keys] of Object.entries(CWX_TOPIC_GROUPS)) {
    const og = document.createElement("optgroup");
    og.label = group;
    for (const k of keys) if (CWX_GREET_TOPICS[k]) og.appendChild(opt(k));
    if (og.children.length) sel.appendChild(og);
  }
  // Chủ đề tự thêm vào CWX_GREET_TOPICS mà chưa xếp nhóm.
  const rest = Object.keys(CWX_GREET_TOPICS).filter((k) => !used.has(k));
  if (rest.length) {
    const og = document.createElement("optgroup");
    og.label = "Khác";
    for (const k of rest) og.appendChild(opt(k));
    sel.appendChild(og);
  }
  const mine = document.createElement("option");
  mine.value = "mine";
  mine.textContent = "Của tôi (tự soạn)";
  sel.appendChild(mine);

  // Chủ đề đi kèm ảnh (Nền > Tải lên)
  const gt = $("#galTopic");
  gt.innerHTML = '<option value="">Không đổi</option>';
  for (const n of Array.from(sel.children)) gt.appendChild(n.cloneNode(true));
}

// Ô xem thử lời chào của từng dịp lễ (không cần chờ đến ngày đó).
function buildOccasions() {
  const sel = $("#greetDemo");
  if (!sel) return;
  sel.innerHTML = '<option value="">Theo ngày thật</option>';
  const b = document.createElement("option");
  b.value = "birthday";
  b.textContent = "Sinh nhật";
  sel.appendChild(b);
  for (const e of CWX_EVENTS) {
    const o = document.createElement("option");
    o.value = e.id;
    o.textContent = e.name;
    sel.appendChild(o);
  }
}

// Danh sách font web cho chữ chung và lời chào.
function buildFonts() {
  for (const id of ["#fontWeb", "#greetFont"]) {
    const sel = $(id);
    sel.innerHTML = '<option value="">Mặc định</option>';
    for (const [key, f] of Object.entries(CWX_WEBFONTS)) {
      const o = document.createElement("option");
      o.value = key;
      o.textContent = f.name;
      sel.appendChild(o);
    }
  }
}

// Thư viện ảnh người dùng, kèm nút thêm ảnh.
const MAX_USER_GAL = 12;
let userGal = []; // {id, kind: "file" | "url", name, src, thumb}
let profiles = []; // {id, name, data}

function galTile(id, name, thumb, del) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.gal = id;
  b.title = name;
  b.style.backgroundImage = `url("${String(thumb).replace(/["\\\n\r]/g, (ch) => encodeURIComponent(ch))}")`;
  const label = document.createElement("span");
  label.textContent = name;
  b.appendChild(label);
  if (del) {
    const x = document.createElement("i");
    x.className = "del";
    x.dataset.galdel = id;
    x.title = "Xoá khỏi danh sách";
    x.textContent = "×";
    b.appendChild(x);
  }
  return b;
}

function buildGallery() {
  const box = $("#gallery");
  box.innerHTML = "";
  for (const u of userGal) box.appendChild(galTile("u:" + u.id, u.name, u.thumb, true));
  const add = document.createElement("button");
  add.type = "button";
  add.className = "add";
  add.dataset.galadd = "1";
  add.innerHTML = "<span><b>+</b>Thêm ảnh</span>";
  box.appendChild(add);
  $$("#gallery button[data-gal]").forEach((b) => b.classList.toggle("active", S.bgMode === "gallery" && b.dataset.gal === S.bgGallery));
}

function saveUserGal() {
  save();
}

// Thêm một ảnh vào danh sách (bỏ qua nếu đã có). Trả về id dạng "u:...".
function addToGallery(item) {
  let u = userGal.find((x) => x.src === item.src);
  if (!u) {
    if (userGal.length >= MAX_USER_GAL) {
      $("#galStatus").textContent = `Thư viện đã đủ ${MAX_USER_GAL} ảnh. Hãy xóa một ảnh trước khi thêm ảnh mới.`;
      return "";
    }
    u = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ...item };
    userGal.unshift(u);
    saveUserGal();
    buildGallery();
  }
  return "u:" + u.id;
}

// Chọn ảnh trong thư viện người dùng.
async function pickGallery(id) {
  const st = $("#galStatus");
  const u = userGal.find((x) => "u:" + x.id === id);
  if (!u) return;
  Object.assign(S, { bgMode: "gallery", bgGallery: id, bgImage: u.src });
  const t = S.galTopics[id];
  if (S.greetLink && t) Object.assign(S, { greetTopic: t, greetMode: "random" });
  st.textContent = "";
  paint(); save();
}

// Đọc file ảnh: bản đủ lớn (tối đa 1920px) để làm nền và thumbnail 320x180.
async function processFile(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const t = document.createElement("canvas");
  t.width = 320; t.height = 180;
  const tk = Math.max(320 / bmp.width, 180 / bmp.height);
  const tw = bmp.width * tk, th = bmp.height * tk;
  t.getContext("2d").drawImage(bmp, (320 - tw) / 2, (180 - th) / 2, tw, th);
  return { src: c.toDataURL("image/jpeg", 0.85), thumb: t.toDataURL("image/jpeg", 0.8) };
}

// Màu của chính popup (tab đang chọn, nút, liên kết).
function paintExt() {
  const r = panel.style;
  if (S.extColor && CWX_HEX.test(S.extColor)) {
    r.setProperty("--cwx-brand", S.extColor);
    r.setProperty("--cwx-brand-soft", `color-mix(in srgb, ${S.extColor} 18%, transparent)`);
  } else {
    r.removeProperty("--cwx-brand");
    r.removeProperty("--cwx-brand-soft");
  }
}

// Popup giữ bảng màu riêng; ở đây chỉ báo màu đang áp dụng cho trang chat.
function paintAccent() {
  const c = cwxAccentColor({ ...S, enabled: true });
  const info = $("#accentInfo");
  if (info) info.textContent = c ? `Đang dùng màu ${c}.` : "Đang giữ màu cam gốc.";
}

// data-when="khoá=giá trị|giá trị;khoá=giá trị": hiện khi mọi điều kiện đều đúng.
function whenOk(el) {
  if (!el.dataset.when) return true;
  return el.dataset.when.split(";").every((c) => {
    const [k, v] = c.split("=");
    return v.split("|").includes(String(S[k]));
  });
}

function paintTone() {
  const el = $("#toneInfo");
  if (!el) return;
  const word = (t) => (t === "light" ? "panel sáng, chữ tối" : "panel tối, chữ sáng");
  if (S.panelTone === "app") el.textContent = "Chữ và panel theo nút sáng/tối của app.";
  else if (S.panelTone === "light" || S.panelTone === "dark") el.textContent = `Đang dùng ${word(S.panelTone)}.`;
  else {
    const tone = cwxResolveTone(S, meta && cwxIsImg({ bgMode: meta.mode }) ? meta.lum : null);
    if (tone) el.textContent = `Tự nhận theo nền: ${word(tone)}.`;
    else if (cwxIsImg(S)) el.textContent = "Chưa đọc được màu ảnh (link của site chặn truy cập pixel). Chọn Sáng hoặc Tối, hoặc dùng ảnh từ máy.";
    else el.textContent = "";
  }
  const m = $("#matchInfo");
  if (m) {
    const tone = cwxResolveTone(S, meta && cwxIsImg({ bgMode: meta.mode }) ? meta.lum : null);
    const di = cwxDimInfo(S, tone);
    m.textContent = S.bgMatch === "off"
      ? "Đang giữ nguyên nền. Bấm lại một nút để bật."
      : `Nền được phủ ${di.tone === "light" ? "trắng" : "đen"} cho ${S.bgMatch === "same" ? "cùng màu" : "ngược màu"} với panel. Bấm lại nút đang chọn để giữ nguyên nền.`;
  }
}

function paint() {
  $$("[data-key]").forEach((el) => {
    const v = S[el.dataset.key];
    if (el.classList.contains("seg")) {
      $$("button", el).forEach((b) => b.classList.toggle("active", b.dataset.val === String(v)));
      return;
    }
    if (el.type === "checkbox") el.checked = !!v;
    else if (el.type === "color") el.value = v || COLOR_FALLBACK[el.dataset.key] || "#000000";
    else if (el !== document.activeElement || el.type === "range") el.value = v ?? "";
    const out = el.closest(".row")?.querySelector("output");
    if (out) out.textContent = el.value + (el.dataset.unit || "");
    const note = el.closest(".row")?.querySelector(".note");
    if (note) note.textContent = v ? "" : "Mặc định";
  });

  $$("[data-mode],[data-scope],[data-when]").forEach((el) => {
    const modeOk = !el.dataset.mode || el.dataset.mode.split(" ").includes(S.bgMode);
    const scopeOk = !el.dataset.scope || el.dataset.scope === S.bgScope;
    el.hidden = !(modeOk && scopeOk && whenOk(el));
  });
  $$(".tab").forEach((t) => (t.hidden = t.dataset.tab !== tab));
  $$("[data-tabbtn]").forEach((b) => {
    const on = b.dataset.tabbtn === tab;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on);
  });

  $$("#themes button").forEach((b) => b.classList.toggle("active", S.bgMode === "theme" && b.dataset.cwxTheme === cwxThemeKey(S)));
  $$("#themes button[data-gal]").forEach((b) => b.setAttribute("aria-pressed", String(S.bgMode === "gallery" && b.dataset.gal === S.bgGallery)));
  $$("#themes button[data-cwx-theme]").forEach((b) => b.setAttribute("aria-pressed", String(S.bgMode === "theme" && b.dataset.cwxTheme === cwxThemeKey(S))));
  $$("[data-pos]").forEach((b) => b.classList.toggle("active", b.dataset.pos === `${S.bgPosX},${S.bgPosY}`));

  const uploaded = String(S.bgImage).startsWith("data:");
  if (document.activeElement !== $("#urlInput")) $("#urlInput").value = uploaded ? "" : S.bgImage;
  $("#status").textContent = uploaded ? "Đang dùng ảnh bạn đã chọn từ máy." : "";

  const box = $("#greetPreviewBox");
  const gp = $("#greetPreview");
  gp.textContent = cwxGreeting(S, null, previewPick);
  gp.lang = S.greetLang === "en" ? "en" : "vi";
  box.classList.toggle("stacked", S.greetLayout === "stacked");
  box.classList.toggle("noicon", !S.greetIcon);
  const pi = $("#greetPreviewIcon");
  if (!pi.firstChild) pi.innerHTML = cwxIconSvg();
  pi.style.color = S.greetIconColor || CWX_ICON_ORANGE;
  pi.style.width = pi.style.height = Math.round(Math.min(56, Math.max(20, S.greetIconSize * 0.6))) + "px";
  $$("#gallery button[data-gal]").forEach((b) => b.classList.toggle("active", S.bgMode === "gallery" && b.dataset.gal === S.bgGallery));
  const gt = $("#galTopic");
  gt.value = S.galTopics[S.bgGallery] || "";
  gt.disabled = S.bgMode !== "gallery" || !S.bgGallery;
  paintAvatar();
  paintPreview();
  paintExt();
  paintTone();
  paintAccent();
}

// Xem thử avatar tròn. Khớp với cwxBuildCSS: chế độ "Ảnh nền" mà nền không phải ảnh thì dùng ảnh riêng (nếu có).
function paintAvatar() {
  const ap = $("#avatarPreview");
  if (!ap) return;
  const bgSrc = cwxIsImg(S) && !cwxIsVideo(S.bgImage) ? String(S.bgImage || "") : "";
  const src = S.avatarMode === "image" ? S.avatarImage : S.avatarMode === "bg" ? bgSrc || S.avatarImage : "";
  const i = ap.firstElementChild;
  ap.style.width = ap.style.height = Math.max(40, S.avatarSize * 1.6) + "px";
  i.style.backgroundImage = src ? `url(${JSON.stringify(src)})` : "none";
  i.style.backgroundPosition = `${S.avatarPosX}% ${S.avatarPosY}%`;
  i.style.backgroundSize = "cover";
  i.style.backgroundRepeat = "no-repeat";
  i.style.transform = `scale(${S.avatarZoom / 100})`;
  i.style.transformOrigin = `${S.avatarPosX}% ${S.avatarPosY}%`;
  const warn = $("#avatarWarn");
  if (warn) {
    let msg = "";
    if (S.avatarMode === "bg" && !bgSrc && !S.avatarImage) msg = "Nền hiện tại chưa phải ảnh nên avatar chưa đổi. Chọn nền Liên kết hoặc Tải lên, hoặc chuyển sang Ảnh riêng.";
    else if (S.avatarMode === "image" && !S.avatarImage) msg = "Chưa có ảnh nào. Chọn ảnh, dán link hoặc kéo thả ảnh vào đây.";
    warn.textContent = msg;
    warn.hidden = !msg;
  }
  // Chỉ hiện ghi chú "đang xem thử" khi thật sự đang xem thử.
  const dn = $("#demoNote");
  if (dn && !dn.hidden && !S.greetDemo) dn.hidden = true;
}

// Ô xem trước vị trí ảnh: kéo để dời, lăn chuột để thu phóng.
let pv = { src: "", w: 0, h: 0, d: null };
function paintPreview() {
  const box = $("#posPreview");
  if (!box) return;
  const src = String(S.bgImage || "");
  if (!cwxIsImg(S) || !src || cwxIsVideo(src) || !cwxBgUrl(S)) {
    box.dataset.empty = "1";
    pv.d = null;
    return;
  }
  box.dataset.empty = "";
  const fw = box.clientWidth, fh = box.clientHeight;
  if (!fw || !fh) return; // đang ẩn
  if (pv.src !== src) {
    pv = { src, w: 0, h: 0, d: null };
    const im = new Image();
    im.onload = () => {
      if (String(S.bgImage || "") === src) {
        pv.w = im.naturalWidth;
        pv.h = im.naturalHeight;
        paintPreview();
      }
    };
    im.src = src;
  }
  box.style.aspectRatio = `${screen.width} / ${screen.height}`;
  box.style.backgroundImage = cwxBgUrl(S);
  const d = cwxImgDims(S, { w: pv.w, h: pv.h }, fw, fh, fw / screen.width);
  pv.d = d;
  box.style.backgroundSize = d ? `${d.w}px ${d.h}px` : S.bgFit === "stretch" ? "100% 100%" : "cover";
  box.style.backgroundPosition = cwxBgPos(S);
}

(() => {
  const box = $("#posPreview");
  let drag = null;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  box.addEventListener("pointerdown", (e) => {
    if (!pv.d) return;
    box.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, px: S.bgPosX, py: S.bgPosY };
  });
  box.addEventListener("pointermove", (e) => {
    if (!drag || !pv.d) return;
    const sx = box.clientWidth - pv.d.w, sy = box.clientHeight - pv.d.h;
    if (Math.abs(sx) > 1) S.bgPosX = clamp(Math.round(((sx * drag.px) / 100 + (e.clientX - drag.x)) / sx * 100), 0, 100);
    if (Math.abs(sy) > 1) S.bgPosY = clamp(Math.round(((sy * drag.py) / 100 + (e.clientY - drag.y)) / sy * 100), 0, 100);
    paint();
    save();
  });
  const end = () => { drag = null; };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);
  box.addEventListener("wheel", (e) => {
    e.preventDefault();
    S.bgZoom = clamp(S.bgZoom + (e.deltaY < 0 ? 5 : -5), 50, 300);
    paint();
    save();
  }, { passive: false });
})();

// ---------- Hồ sơ, tự đổi theo giờ, sao lưu ----------
const MAX_PROFILES = 10;
function saveProfiles() {
  save();
}

function buildProfiles() {
  const list = $("#profList");
  list.innerHTML = "";
  for (const p of profiles) {
    const row = document.createElement("div");
    row.className = "proj";
    const name = document.createElement("span");
    name.textContent = p.name;
    const apply = document.createElement("button");
    apply.type = "button";
    apply.className = "btn";
    apply.dataset.profapply = p.id;
    apply.textContent = "Áp dụng";
    const del = document.createElement("button");
    del.type = "button";
    del.className = "x";
    del.dataset.profdel = p.id;
    del.title = "Xoá hồ sơ";
    del.textContent = "×";
    row.append(name, apply, del);
    list.appendChild(row);
  }
  $("#profEmpty").hidden = profiles.length > 0;
  for (const sel of [$("#schedDay"), $("#schedNight")]) {
    sel.innerHTML = '<option value="">Chọn hồ sơ</option>';
    for (const p of profiles) {
      const o = document.createElement("option");
      o.value = p.id;
      o.textContent = p.name;
      sel.appendChild(o);
    }
    sel.value = S[sel.dataset.key] || "";
  }
}

$("#profSave").addEventListener("click", () => {
  if (profiles.length >= MAX_PROFILES) {
    $("#ioStatus").textContent = `Tối đa ${MAX_PROFILES} hồ sơ, hãy xoá bớt.`;
    return;
  }
  const data = {};
  for (const k of Object.keys(S)) if (!CWX_PROFILE_SKIP.includes(k)) data[k] = S[k];
  const name = $("#profName").value.trim().slice(0, 24) || `Hồ sơ ${profiles.length + 1}`;
  profiles.push({ id: Date.now().toString(36), name, data: JSON.parse(JSON.stringify(data)) });
  $("#profName").value = "";
  $("#ioStatus").textContent = "";
  saveProfiles();
  buildProfiles();
});

function exportAll() {
  const blob = new Blob([JSON.stringify({ app: "cwx-customizer", v: 2, settings: S, profiles, gallery: userGal })], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "cwx-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

async function importAll(file) {
  const st = $("#ioStatus");
  try {
    const o = JSON.parse(await file.text());
    if (!o || typeof o !== "object" || !o.settings) throw new Error("format");
    S = loadSettings(o.settings, S.appTheme);
    profiles = (Array.isArray(o.profiles) ? o.profiles : [])
      .filter((p) => p && typeof p.id === "string" && typeof p.name === "string" && p.data && typeof p.data === "object")
      .slice(0, MAX_PROFILES)
      .map((p) => ({ id: p.id.slice(0, 20), name: p.name.slice(0, 24), data: p.data }));
    userGal = (Array.isArray(o.gallery) ? o.gallery : [])
      .filter((u) => u && typeof u.id === "string" && typeof u.src === "string" && typeof u.thumb === "string" && /^(https?:|data:image\/)/i.test(u.src))
      .slice(0, MAX_USER_GAL)
      .map((u) => ({ id: u.id.slice(0, 20), kind: u.kind === "url" ? "url" : "file", name: String(u.name || "Ảnh").slice(0, 24), src: u.src, thumb: u.thumb }));
    save();
    buildProfiles();
    buildGallery();
    paint();
    st.textContent = "Đã nhập vào bản nháp. Nhấn Lưu thay đổi để áp dụng chính thức.";
  } catch (err) {
    st.textContent = "File không hợp lệ.";
  }
}

$("#exportBtn").addEventListener("click", exportAll);
$("#importBtn").addEventListener("click", () => $("#importFile").click());
$("#importFile").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (f) importAll(f);
  e.target.value = "";
});

// Avatar riêng: cắt vuông 256px. Dùng chung cho chọn file, kéo thả và dán ảnh.
function avatarStatus(msg) {
  const el = $("#avatarStatus");
  if (el) el.textContent = msg || "";
}
async function setAvatarFromBlob(file) {
  if (!file || !/^image\//i.test(file.type || "image/")) { avatarStatus("File này không phải ảnh."); return; }
  try {
    const bmp = await createImageBitmap(file);
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const k = Math.max(256 / bmp.width, 256 / bmp.height);
    c.getContext("2d").drawImage(bmp, (256 - bmp.width * k) / 2, (256 - bmp.height * k) / 2, bmp.width * k, bmp.height * k);
    S.avatarImage = c.toDataURL("image/jpeg", 0.88);
    S.avatarMode = "image";
    avatarStatus("Đã đặt avatar.");
    paint();
    save();
  } catch (err) {
    avatarStatus("Không đọc được ảnh này, thử file khác (JPG, PNG, WebP).");
  }
}

$("#pickAvatar").addEventListener("click", () => $("#avatarFile").click());
$("#avatarFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  await setAvatarFromBlob(file);
});

// Link ảnh: dùng thẳng link (không cần CORS), kiểm tra ảnh tải được rồi mới lưu.
$("#avatarUrl").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  const url = e.target.value.trim();
  if (!/^https?:\/\//i.test(url) || url.length > 2000) { avatarStatus("Link phải bắt đầu bằng http:// hoặc https://"); return; }
  const im = new Image();
  im.onload = () => {
    S.avatarImage = url;
    S.avatarMode = "image";
    e.target.value = "";
    avatarStatus("Đã đặt avatar từ link.");
    paint();
    save();
  };
  im.onerror = () => avatarStatus("Không tải được ảnh từ link này.");
  im.src = url;
});

// Kéo thả và dán ảnh. Cửa sổ popup không đóng khi kéo thả, nên đây là cách chắc chắn nhất.
const avatarCard = $("#avatarCard");
avatarCard.addEventListener("dragover", (e) => {
  if (Array.from(e.dataTransfer?.types || []).includes("Files")) e.preventDefault();
});
avatarCard.addEventListener("drop", async (e) => {
  const f = Array.from(e.dataTransfer?.files || []).find((x) => /^image\//i.test(x.type));
  if (!f) return;
  e.preventDefault();
  await setAvatarFromBlob(f);
});
panel.addEventListener("paste", async (e) => {
  if (tab !== "greet" || S.avatarMode !== "image") return;
  const f = Array.from(e.clipboardData?.files || []).find((x) => /^image\//i.test(x.type));
  if (!f) return;
  e.preventDefault();
  await setAvatarFromBlob(f);
});

$("#galTopic").addEventListener("change", (e) => {
  if (!S.bgGallery) return;
  if (e.target.value) S.galTopics[S.bgGallery] = e.target.value;
  else delete S.galTopics[S.bgGallery];
  if (S.greetLink && e.target.value) Object.assign(S, { greetTopic: e.target.value, greetMode: "random" });
  paint();
  save();
});

function onInput(e) {
  const el = e.target.closest("[data-key]");
  if (!el || el.classList.contains("seg")) return;
  const k = el.dataset.key;
  S[k] = el.type === "checkbox" ? el.checked : el.type === "range" ? Number(el.value) : el.value;
  paint();
  save();
}

panel.addEventListener("input", onInput);
panel.addEventListener("change", onInput);

panel.addEventListener("click", (e) => {
  if (e.target.closest("[data-cwx-close]")) { close(); return; }
  const tb = e.target.closest("[data-tabbtn]");
  if (tb) {
    tab = tb.dataset.tabbtn;
    try { localStorage.setItem("cwx-tab", tab); } catch (err) { /* bỏ qua */ }
    paint();
    return;
  }

  const seg = e.target.closest(".seg button[data-val]");
  if (seg) {
    const key = seg.closest(".seg").dataset.key;
    // Nhóm "nền so với panel": bấm lại nút đang chọn thì tắt.
    S[key] = key === "bgMatch" && S[key] === seg.dataset.val ? "off" : seg.dataset.val;
    paint(); save();
    return;
  }

  const pos = e.target.closest("[data-pos]");
  if (pos) {
    const [x, y] = pos.dataset.pos.split(",").map(Number);
    S.bgPosX = x; S.bgPosY = y;
    paint(); save();
    return;
  }

  const zoom = e.target.closest("[data-zoom]");
  if (zoom) {
    S.bgZoom = Math.min(300, Math.max(50, Number(S.bgZoom) + Number(zoom.dataset.zoom)));
    paint();
    save();
    return;
  }

  if (e.target.closest("[data-resetimg]")) {
    Object.assign(S, IMG_DEFAULTS);
    paint(); save();
    return;
  }

  if (e.target.closest("#shuffleGreet")) {
    const prev = cwxGreeting(S, null, previewPick);
    for (let i = 0; i < 6; i++) {
      previewPick = Math.random();
      if (cwxGreeting(S, null, previewPick) !== prev) break;
    }
    S.greetNonce = previewPick; // trang chat nhận giá trị này và đổi lời chào ngay
    paint(); save();
    return;
  }

  const rd = e.target.closest("[data-resetdef]");
  if (rd) { S[rd.dataset.resetdef] = CWX_DEFAULTS[rd.dataset.resetdef]; paint(); save(); return; }

  const reset = e.target.closest("[data-reset]");
  if (reset) { S[reset.dataset.reset] = ""; paint(); save(); return; }

  const papply = e.target.closest("[data-profapply]");
  if (papply) {
    const p = profiles.find((x) => x.id === papply.dataset.profapply);
    if (p) {
      const d = JSON.parse(JSON.stringify(p.data)); // bản sao, để sửa tiếp không làm đổi hồ sơ
      for (const k of Object.keys(d)) if (!CWX_PROFILE_SKIP.includes(k)) S[k] = cloneDraft(d[k]);
      S = cloneDraft(cwxLoad(S));
      buildProfiles();
      paint();
      save();
    }
    return;
  }
  const pdel = e.target.closest("[data-profdel]");
  if (pdel) {
    const id = pdel.dataset.profdel;
    profiles = profiles.filter((x) => x.id !== id);
    if (S.schedDay === id) S.schedDay = "";
    if (S.schedNight === id) S.schedNight = "";
    saveProfiles();
    buildProfiles();
    paint();
    save();
    return;
  }
  const gdel = e.target.closest("[data-galdel]");
  if (gdel) {
    const id = gdel.dataset.galdel;
    userGal = userGal.filter((x) => "u:" + x.id !== id);
    if (S.bgGallery === id) {
      Object.assign(S, { bgMode: "none", bgGallery: "", bgImage: "" });
    }
    saveUserGal();
    buildGallery();
    paint();
    return;
  }
  if (e.target.closest("[data-galadd]")) { $("#galFile").click(); return; }
  const gal = e.target.closest("[data-gal]");
  if (gal) { pickGallery(gal.dataset.gal); return; }

  const theme = e.target.closest("[data-cwx-theme]");
  if (theme) {
    Object.assign(S, { bgMode: "theme", bgTheme: theme.dataset.cwxTheme });
    paint(); save();
  }
});

$("#urlInput").addEventListener("input", (e) => {
  S.bgImage = e.target.value.trim();
  S.bgGallery = "";
  save();
  let valid = false;
  try {
    const url = new URL(S.bgImage);
    valid = url.protocol === "http:" || url.protocol === "https:";
  } catch {
    valid = false;
  }
  $("#status").textContent = S.bgImage && !valid ? "Đường dẫn cần bắt đầu bằng http:// hoặc https://." : "";
  $("#status").dataset.state = S.bgImage && !valid ? "error" : "neutral";
});

// Dán link xong (Enter hoặc rời ô): thử tải ảnh, nếu được thì lưu đường dẫn vào mục Tải lên.
$("#urlInput").addEventListener("change", (e) => {
  const url = e.target.value.trim();
  if (!/^https?:\/\//i.test(url)) return;
  const im = new Image();
  im.onload = () => {
    let name = "Link";
    try { name = decodeURIComponent(new URL(url).pathname.split("/").pop() || new URL(url).hostname).replace(/\.[^.]+$/, "").slice(0, 24) || "Link"; } catch (err) { /* bỏ qua */ }
    const galleryId = addToGallery({ kind: "url", name, src: url, thumb: url });
    if (galleryId) {
      S.bgGallery = galleryId;
      $("#galStatus").textContent = "Đã kiểm tra và thêm ảnh vào thư viện xem trước.";
      paint();
      save();
    }
  };
  im.onerror = () => { $("#status").textContent = "Không tải được ảnh từ đường dẫn này."; $("#status").dataset.state = "error"; };
  im.src = url;
});

$("#galFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const { src, thumb } = await processFile(file);
    const name = file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "Ảnh";
    const galleryId = addToGallery({ kind: "file", name, src, thumb });
    if (!galleryId) {
      e.target.value = "";
      return;
    }
    S.bgGallery = galleryId;
    S.bgImage = src;
    S.bgMode = "gallery"; // ảnh tải lên nằm trong mục Tải lên
    paint();
    save();
  } catch (err) {
    $("#status").textContent = "Không đọc được ảnh này, thử file khác.";
    $("#galStatus").textContent = "Không đọc được ảnh này, thử file khác.";
  }
  e.target.value = "";
});

$("#reset")?.addEventListener("click", () => {
  S = cloneDraft(cwxLoad({}));
  paint();
  save();
});

store.onChanged((changes, { remote = false, scopeChanged = false } = {}) => {
  if (scopeChanged) {
    meta = changes[CWX_META]?.newValue || null;
    savedSettings = loadSettings(changes[CWX_KEY]?.newValue);
    S = cloneDraft(cwxLoad(savedSettings));
    S.greetDemo = "";
    savedGallery = cloneDraft(Array.isArray(changes[CWX_USERGAL]?.newValue) ? changes[CWX_USERGAL].newValue : []);
    userGal = cloneDraft(savedGallery);
    savedProfiles = cloneDraft(Array.isArray(changes[CWX_PROFILES]?.newValue) ? changes[CWX_PROFILES].newValue : []);
    profiles = cloneDraft(savedProfiles);
    loadError = null;
    saving = false;
    settingsLoaded = true;
    baselineDraft = serializeDraft();
    $("#saveWarn").hidden = true;
    buildGallery();
    buildProfiles();
    paint();
    previewDraft();
    updateSaveStatus();
    return;
  }

  if (changes[CWX_META]) {
    meta = changes[CWX_META].newValue || null;
    paintTone();
  }
  const hasSavedChanges = [CWX_KEY, CWX_USERGAL, CWX_PROFILES].some((key) => changes[key]);
  if (!hasSavedChanges || saving) return;
  if (serializeDraft() !== baselineDraft) {
    const warn = $("#saveWarn");
    warn.textContent = remote
      ? "Một tab khác đã lưu thay đổi. Bản nháp hiện tại vẫn được giữ; hãy Huỷ để tải cấu hình mới trước khi lưu tiếp."
      : "Cấu hình đã được thay đổi ở nơi khác. Bản nháp hiện tại vẫn được giữ; hãy Huỷ để tải cấu hình mới trước khi lưu tiếp.";
    warn.hidden = false;
    return;
  }
  if (changes[CWX_KEY]) {
    savedSettings = loadSettings(changes[CWX_KEY].newValue, savedSettings.appTheme);
    S = cloneDraft(cwxLoad(savedSettings));
    S.greetDemo = "";
  }
  if (changes[CWX_USERGAL]) {
    savedGallery = cloneDraft(changes[CWX_USERGAL].newValue || []);
    userGal = cloneDraft(savedGallery);
    buildGallery();
  }
  if (changes[CWX_PROFILES]) {
    savedProfiles = cloneDraft(changes[CWX_PROFILES].newValue || []);
    profiles = cloneDraft(savedProfiles);
    buildProfiles();
  }
  baselineDraft = serializeDraft();
  paint();
  previewDraft();
  updateSaveStatus();
});

try {
  const t = localStorage.getItem("cwx-tab");
  if (TABS.includes(t)) tab = t;
} catch (err) { /* bỏ qua */ }

buildThemes();
buildGallery();
buildTopics();
buildOccasions();
buildFonts();
store.get([CWX_KEY, CWX_META, CWX_USERGAL, CWX_PROFILES]).then((res) => {
  savedSettings = loadSettings(res[CWX_KEY], savedSettings.appTheme);
  S = loadSettings(savedSettings);
  S.greetDemo = "";
  savedGallery = cloneDraft(Array.isArray(res[CWX_USERGAL]) ? res[CWX_USERGAL] : []);
  userGal = cloneDraft(savedGallery);
  savedProfiles = cloneDraft(Array.isArray(res[CWX_PROFILES]) ? res[CWX_PROFILES] : []);
  profiles = cloneDraft(savedProfiles);
  buildGallery();
  buildProfiles();
  meta = res[CWX_META] || null;
  baselineDraft = serializeDraft();
  settingsLoaded = true;
  paint();
  updateSaveStatus();
  if (pendingEnabledToggle) {
    pendingEnabledToggle = false;
    S.enabled = !S.enabled;
    paint();
    save();
  }
}).catch((error) => {
  loadError = error;
  const warn = $("#saveWarn");
  warn.textContent = "Không thể đọc cài đặt đã lưu. Không thể lưu cho đến khi dữ liệu được đọc lại thành công.";
  warn.hidden = false;
  updateSaveStatus();
});

// ---------- Mở / đóng bảng ----------
let opener = null;

function open(from) {
  opener = from || document.activeElement;
  panel.dataset.state = "open";
  panel.setAttribute("aria-hidden", "false");
  paint(); // các ô xem trước chỉ đo được kích thước khi bảng đang hiện
  updateSaveStatus();
  const first = $("[data-cwx-close]");
  if (first) first.focus({ preventScroll: true });
  document.querySelectorAll("[data-cwx-open]").forEach((b) => b.setAttribute("aria-expanded", "true"));
}

function restoreSavedDraft() {
  S = cloneDraft(cwxLoad(savedSettings));
  S.greetDemo = "";
  userGal = cloneDraft(savedGallery);
  profiles = cloneDraft(savedProfiles);
  baselineDraft = serializeDraft();
  buildGallery();
  buildProfiles();
  paint();
  previewDraft();
  updateSaveStatus();
}

async function commitChanges() {
  if (loadError) return false;
  if (saving) return false;
  if (serializeDraft() === baselineDraft) return true;
  const saveScope = store.getScope();
  const warn = $("#saveWarn");
  warn.hidden = true;
  saving = true;
  updateSaveStatus();
  try {
    const settingsToSave = cloneDraft(S);
    settingsToSave.greetDemo = "";
    await store.set({
      [CWX_KEY]: settingsToSave,
      [CWX_USERGAL]: cloneDraft(userGal),
      [CWX_PROFILES]: cloneDraft(profiles)
    }, { scopeId: saveScope });
    if (store.getScope() !== saveScope) {
      saving = false;
      return false;
    }
    savedSettings = cloneDraft(cwxLoad(settingsToSave));
    S = cloneDraft(cwxLoad(savedSettings));
    savedGallery = cloneDraft(userGal);
    savedProfiles = cloneDraft(profiles);
    baselineDraft = serializeDraft();
    paint();
    previewDraft();
    updateSaveStatus("Đã lưu");
    saving = false;
    updateSaveStatus();
    return true;
  } catch (error) {
    if (store.getScope() !== saveScope) {
      saving = false;
      return false;
    }
    saving = false;
    warn.textContent = "Không lưu được thay đổi. Dữ liệu thử nghiệm vẫn được giữ lại.";
    warn.hidden = false;
    updateSaveStatus();
    return false;
  }
}

function closeImmediate() {
  if (panel.dataset.state === "closed") return;
  panel.dataset.state = "closed";
  panel.setAttribute("aria-hidden", "true");
  $("#unsavedDialog").hidden = true;
  document.querySelectorAll("[data-cwx-open]").forEach((b) => b.setAttribute("aria-expanded", "false"));
  if (S.greetDemo) { S.greetDemo = ""; paint(); save(); }
  if (opener && opener.isConnected && typeof opener.focus === "function") opener.focus({ preventScroll: true });
  opener = null;
}

function hasUnsavedChanges() {
  return settingsLoaded && serializeDraft() !== baselineDraft;
}

function isSaving() {
  return saving;
}

function discardAndClose() {
  if (saving) return false;
  if (hasUnsavedChanges()) restoreSavedDraft();
  closeImmediate();
  return true;
}

async function close() {
  if (panel.dataset.state === "closed") return;
  if (saving) return;
  if (serializeDraft() !== baselineDraft) {
    $("#unsavedDialog").hidden = false;
    $("#unsavedDialog [data-confirm=\"continue\"]").focus();
    return;
  }
  closeImmediate();
}

function toggle(from) {
  if (panel.dataset.state === "open") close();
  else open(from);
}

$("#cancelChanges")?.addEventListener("click", () => restoreSavedDraft());
$("#saveChanges")?.addEventListener("click", () => commitChanges());
document.addEventListener("cwx:toggle-enabled", () => {
  if (!settingsLoaded) {
    pendingEnabledToggle = !pendingEnabledToggle;
    return;
  }
  S.enabled = !S.enabled;
  paint();
  save();
});
$("#unsavedDialog")?.addEventListener("click", async (e) => {
  const action = e.target.closest("[data-confirm]")?.dataset.confirm;
  if (!action) return;
  if (action === "continue") {
    $("#unsavedDialog").hidden = true;
    $("[data-confirm=\"save\"]").focus();
    return;
  }
  if (action === "discard") {
    restoreSavedDraft();
    closeImmediate();
    return;
  }
  if (await commitChanges()) closeImmediate();
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cwx-open]");
  if (b) toggle(b);
});
panel.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && panel.dataset.state === "open") {
    const dialog = $("#unsavedDialog");
    if (!dialog.hidden) {
      e.preventDefault();
      e.stopPropagation();
      dialog.hidden = true;
      return;
    }
    e.stopPropagation();
    close();
  }
});
document.addEventListener("keydown", (e) => {
  // Alt+Shift+C mở / đóng bảng (T và N do engine xử lý).
  if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.repeat && e.code === "KeyC") {
    e.preventDefault();
    toggle();
  }
});

// Không ghi được (hết dung lượng, trình duyệt chặn): báo ngay trong bảng.
window.addEventListener("cwx:save-error", () => {
  const w = $("#saveWarn");
  w.textContent = "Không lưu được thay đổi vào trình duyệt (có thể đã hết dung lượng). Thử xoá bớt ảnh trong Tải lên, hoặc xuất file sao lưu.";
  w.hidden = false;
});

return { open, close, toggle, hasUnsavedChanges, isSaving, discardAndClose };
}
