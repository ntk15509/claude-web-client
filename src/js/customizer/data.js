// Dữ liệu và hàm thuần dùng chung cho engine (áp dụng lên trang) và panel (giao diện chỉnh).
// Chuyển từ shared.js của extension: không còn phụ thuộc chrome.*.
const CWX_KEY = "cwx";
const CWX_USERGAL = "cwx_gallery"; // ảnh người dùng đã tải lên / dán link, hiện ở Nền > Tải lên
const CWX_PROFILES = "cwx_profiles"; // hồ sơ cài đặt đã lưu
const CWX_CMD = "cwx_cmd"; // lệnh phím tắt (không lưu, chỉ phát sự kiện)
const CWX_META = "cwx_meta"; // engine ghi lại tông nền đã nhận diện để panel hiển thị

const CWX_DEFAULTS = {
  enabled: true,
  // Hình nền
  bgMode: "none", // none | color | gradient | theme | image | gallery (ảnh có sẵn)
  bgColor: "#1f2937",
  bgColor2: "#4f46e5",
  bgAngle: 135,
  bgTheme: "aurora",
  bgImage: "",
  bgGallery: "", // id ảnh có sẵn đang dùng (chế độ gallery)
  bgScope: "full", // full: phủ cả cửa sổ (mặc định) | frame: ảnh chỉ trong khung chat
  bgFit: "auto", // auto | cover | contain | height | width | stretch | original
  bgZoom: 100, // % thu phóng thêm sau khi đã áp dụng cách đặt ảnh
  bgPosX: 50, // 0 = sát trái, 50 = giữa, 100 = sát phải
  bgPosY: 50, // 0 = sát trên, 50 = giữa, 100 = sát dưới
  bgBlur: 0, // làm mờ ảnh trong khung
  outerBlur: 40, // độ mờ của nền lấp chỗ trống / ngoài khung
  bgDim: 25, // độ phủ nền: đen với nền tối, trắng với nền sáng
  sideOpacity: 20, // độ đặc của sidebar + thanh tên (ảnh trong khung)
  panelOpacity: 70,
  panelBlur: 12,
  panelTone: "auto", // auto (theo nền) | light | dark | app (theo nút sáng/tối của app); panel gồm sidebar, thanh tên, ô nhập
  bgMatch: "same", // nền so với panel: same (cùng màu, mặc định) | inverse (ngược màu) | off (giữ nguyên)
  tintAmount: 60, // % mức sidebar / thanh tên / panel ngả theo màu của nền (0 = tắt)
  // Tinh chỉnh màu của hình ảnh (chỉ chế độ Hình ảnh)
  imgBright: 100, // %
  imgContrast: 100, // %
  imgSat: 100, // %
  imgHue: 0, // độ
  imgGray: 0, // %
  // Màu nhấn (thay cho màu cam gốc: ✳, nút gửi, nút New Chat...)
  accentMode: "single", // single (màu tuỳ chọn) | off (giữ màu cam gốc)
  accentSingle: "#24272f",
  // Giao diện ("" = dùng mặc định của app)
  userBubble: "",
  aiBubble: "",
  textColor: "",
  font: "",
  fontSize: 16,
  contentWidth: 760,
  radius: 18,
  // Lời chào khi cuộc trò chuyện còn trống
  greetOn: true,
  greetMode: "time", // time (theo giờ, mặc định) | random | help | custom
  greetTopic: "friendly", // chủ đề của lời chào ngẫu nhiên (xem CWX_GREET_TOPICS), hoặc "all" = trộn mọi chủ đề
  greetNonce: 0, // số 0..1 do nút "Câu khác" ghi vào, đổi giá trị này thì lời chào trên trang đổi theo
  greetName: "",
  greetLang: "vi", // vi | en
  greetCustom: "",
  greetLayout: "inline", // inline | stacked
  greetIcon: true,
  greetIconSize: 64, // px, cỡ biểu tượng ở lời chào
  greetIconColor: "", // "" = màu cam gốc; không phụ thuộc "Màu nhấn"
  greetLines: "", // câu lời chào tự soạn, mỗi dòng một câu (chủ đề "mine")
  greetOccasion: true, // lời chào riêng cho ngày lễ, Tết, sinh nhật
  greetDemo: "", // id dịp đang xem thử (chọn trong popup), rỗng = theo ngày thật
  greetBirthday: "", // "dd/mm"
  greetAnim: "fade", // fade | words | off
  greetFont: "", // khoá trong CWX_WEBFONTS, "" = font mặc định của lời chào
  greetLink: true, // chọn ảnh có chủ đề đi kèm thì tự đổi chủ đề lời chào
  galTopics: {}, // {id ảnh: chủ đề lời chào}; mặc định không đổi
  // Ẩn / hiện
  hideModel: false,
  hideAvatars: false,
  hideAttach: false,
  hideBrand: false,
  noAnim: false,
  // Màu của chính bảng tuỳ chỉnh ("" = cam mặc định)
  extColor: "",
  // Avatar của Claude
  avatarMode: "default", // default | bg (cắt từ ảnh nền) | image (ảnh riêng)
  avatarImage: "",
  avatarSize: 30,
  avatarZoom: 100,
  avatarPosX: 50,
  avatarPosY: 50,
  // Nền động
  slideOn: false,
  slideEvery: "chat", // chat | load | số phút
  fxMode: "none", // xem CWX_FX
  parallax: false,
  // Chữ, tab trình duyệt
  fontWeb: "", // khoá trong CWX_WEBFONTS
  tabTitle: "",
  tabIcon: "", // một emoji
  // Tự đổi hồ sơ theo giờ
  schedOn: false,
  schedDay: "",
  schedNight: "",
  schedDayFrom: "06:00",
  schedNightFrom: "18:00"
};

const CWX_HEX = /^#[0-9a-f]{6}$/i;

// Ảnh nền đi kèm (thư mục public/images/). Chọn trong Nền > Tải lên.
const CWX_GALLERY = [
  { id: "aegir", name: "Ägir", file: "images/aegir.jpg", thumb: "images/aegir-thumb.jpg" }
];

// Đường dẫn tuyệt đối tới file trong public/ (tính cả base path khi deploy GitHub Pages).
function cwxAsset(file) {
  const base = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) || "/";
  return base.replace(/\/+$/, "") + "/" + String(file).replace(/^\/+/, "");
}

// Chế độ ảnh: ảnh tự chọn hoặc ảnh có sẵn (cùng cách xử lý).
function cwxIsImg(s) {
  return !!s && (s.bgMode === "image" || s.bgMode === "gallery");
}
const CWX_THEME_ALIAS = { ocean: "sea" };

// Nạp cài đặt đã lưu, đổi các giá trị của bản cũ sang định dạng mới.
function cwxLoad(raw) {
  const s = { ...CWX_DEFAULTS, ...(raw || {}) };
  const px = { left: 0, center: 50, right: 100, top: 0, bottom: 100 };
  if (typeof s.bgPosX === "string") s.bgPosX = s.bgPosX in px ? px[s.bgPosX] : 50;
  if (typeof s.bgPosY === "string") s.bgPosY = s.bgPosY in px ? px[s.bgPosY] : 50;
  if (CWX_THEME_ALIAS[s.bgTheme]) s.bgTheme = CWX_THEME_ALIAS[s.bgTheme];
  if (raw && raw.autoPanel !== undefined) {
    // Bản 1.3.x dùng ba công tắc.
    s.panelTone = raw.autoBoth || raw.autoPanel ? "auto" : raw.panelTone || "dark";
    if (raw.bgMatch === undefined) s.bgMatch = raw.autoBoth || raw.autoImg ? "same" : "inverse";
  } else if (raw && raw.uiTone && !raw.panelTone) s.panelTone = raw.uiTone;
  // Bản cũ có một ô "Nút gửi / nhấn": giữ lại thành màu cố định.
  if (raw && raw.accent !== undefined && raw.accentMode === undefined) {
    if (CWX_HEX.test(raw.accent)) { s.accentMode = "single"; s.accentSingle = raw.accent; }
  }
  delete s.accent;
  // Bản 1.5.0 có chế độ "theo nền": bỏ, đổi thành màu tuỳ chọn.
  if (s.accentMode === "auto") { s.accentMode = "single"; s.accentSingle = CWX_HEX.test(raw && raw.accentLight) ? raw.accentLight : CWX_DEFAULTS.accentSingle; }
  delete s.accentLight; delete s.accentDark;
  if (!CWX_HEX.test(s.accentSingle)) s.accentSingle = CWX_DEFAULTS.accentSingle;
  if (!["single", "off"].includes(s.accentMode)) s.accentMode = "single";
  s.greetNonce = cwxNum(s.greetNonce, 0, 0.999999, 0);
  if (!["random", "time", "help", "custom"].includes(s.greetMode)) s.greetMode = "random";
  if (s.greetTopic === "silver") s.greetTopic = "aegir"; // chủ đề tóc bạc đổi tên thành Ägir (Azur Lane)
  if (s.greetTopic !== "all" && s.greetTopic !== "mine" && !CWX_GREET_TOPICS[s.greetTopic]) s.greetTopic = "friendly";
  s.greetIconSize = cwxNum(s.greetIconSize, 24, 120, 64);
  if (s.greetIconColor && !CWX_HEX.test(s.greetIconColor)) s.greetIconColor = "";
  if (s.extColor && !CWX_HEX.test(s.extColor)) s.extColor = "";
  s.greetLines = String(s.greetLines || "").slice(0, 6000);
  s.greetBirthday = /^\d{1,2}[\/.\-]\d{1,2}$/.test(String(s.greetBirthday || "").trim()) ? String(s.greetBirthday).trim() : "";
  if (!["fade", "words", "off"].includes(s.greetAnim)) s.greetAnim = "fade";
  if (s.greetFont && !CWX_WEBFONTS[s.greetFont]) s.greetFont = "";
  if (s.fontWeb && !CWX_WEBFONTS[s.fontWeb]) s.fontWeb = "";
  if (!s.galTopics || typeof s.galTopics !== "object" || Array.isArray(s.galTopics)) s.galTopics = { ...CWX_DEFAULTS.galTopics };
  if (!["default", "bg", "image"].includes(s.avatarMode)) s.avatarMode = "default";
  // Ảnh riêng: ảnh đã cắt (data:image) hoặc link ảnh https.
  if (typeof s.avatarImage !== "string" || !(/^data:image\//i.test(s.avatarImage) || (/^https?:\/\//i.test(s.avatarImage) && s.avatarImage.length <= 2000))) s.avatarImage = "";
  if (s.greetDemo !== "birthday" && !CWX_EVENTS.some((e) => e.id === s.greetDemo)) s.greetDemo = "";
  s.avatarSize = cwxNum(s.avatarSize, 20, 56, 30);
  s.avatarZoom = cwxNum(s.avatarZoom, 100, 400, 100);
  s.avatarPosX = cwxNum(s.avatarPosX, 0, 100, 50);
  s.avatarPosY = cwxNum(s.avatarPosY, 0, 100, 50);
  if (!/^(chat|load|\d{1,3})$/.test(String(s.slideEvery))) s.slideEvery = "chat";
  s.slideEvery = String(s.slideEvery);
  if (s.fxMode !== "none" && !CWX_FX[s.fxMode]) s.fxMode = "none";
  s.tabTitle = String(s.tabTitle || "").slice(0, 60);
  s.tabIcon = Array.from(String(s.tabIcon || "").trim()).slice(0, 2).join("");
  if (!/^\d\d:\d\d$/.test(s.schedDayFrom)) s.schedDayFrom = "06:00";
  if (!/^\d\d:\d\d$/.test(s.schedNightFrom)) s.schedNightFrom = "18:00";
  delete s.uiTone; delete s.autoBoth; delete s.autoImg; delete s.autoPanel;
  if (!["auto", "light", "dark", "app"].includes(s.panelTone)) s.panelTone = "auto";
  if (!["same", "inverse", "off"].includes(s.bgMatch)) s.bgMatch = "same";
  return s;
}

const CWX_FIT_SIZE = {
  cover: "cover",
  contain: "contain",
  height: "auto 100%",
  width: "100% auto",
  stretch: "100% 100%",
  original: "auto"
};

function cwxFitSize(fit) {
  return CWX_FIT_SIZE[fit] || "";
}

function cwxBgPos(s) {
  return `${cwxNum(s.bgPosX, 0, 100, 50)}% ${cwxNum(s.bgPosY, 0, 100, 50)}%`;
}

function cwxLum(hex) {
  if (typeof hex !== "string" || !CWX_HEX.test(hex)) return null;
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 255000;
}

function cwxContrast(hex) {
  const y = cwxLum(hex);
  return y !== null && y > 0.588 ? "#1a1a1a" : "#ffffff";
}

function cwxNum(v, min, max, fallback) {
  v = Number(v);
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}

function cwxThemeKey(s) {
  const k = CWX_THEME_ALIAS[s.bgTheme] || s.bgTheme;
  return CWX_THEMES[k] ? k : "aurora";
}


// Link video (mp4, webm...) dùng làm nền động.
function cwxIsVideo(u) {
  return /\.(mp4|webm|ogv|m4v)(\?|#|$)/i.test(String(u || ""));
}

// Kích thước ảnh nét (px) theo cách đặt + thu phóng. nat: {w,h} kích thước gốc. unit: tỉ lệ cho "kích thước gốc".
// Trả về null nếu chưa biết kích thước gốc.
function cwxImgDims(s, nat, fw, fh, unit) {
  if (!nat || !nat.w || !nat.h) return null;
  const z = cwxNum(s.bgZoom, 50, 300, 100) / 100;
  let fit = s.bgFit;
  if (fit === "auto") {
    if (nat.w < nat.h) fit = "contain"; // ảnh dọc: vừa chiều cao, căn giữa
    else {
      // Ảnh ngang: phủ kín khung, trừ khi tỉ lệ lệch quá nhiều (sẽ bị cắt quá nhiều).
      const ratio = nat.w / nat.h / (fw / fh);
      fit = ratio >= 0.6 && ratio <= 1.7 ? "cover" : "contain";
    }
  }
  let w, h;
  if (fit === "stretch") { w = fw; h = fh; }
  else {
    const k = fit === "cover" ? Math.max(fw / nat.w, fh / nat.h)
      : fit === "height" ? fh / nat.h
      : fit === "width" ? fw / nat.w
      : fit === "original" ? (unit || 1)
      : Math.min(fw / nat.w, fh / nat.h); // contain
    w = nat.w * k; h = nat.h * k;
  }
  return { w: Math.max(1, Math.round(w * z)), h: Math.max(1, Math.round(h * z)) };
}

// Font web tải từ Google Fonts (đều có dấu tiếng Việt). fb = font dự phòng.
const CWX_WEBFONTS = {
  bevietnam: { name: "Be Vietnam Pro", q: "Be+Vietnam+Pro:wght@400;500;600", fb: "sans-serif" },
  nunito: { name: "Nunito", q: "Nunito:wght@400;600", fb: "sans-serif" },
  quicksand: { name: "Quicksand", q: "Quicksand:wght@400;600", fb: "sans-serif" },
  lexend: { name: "Lexend", q: "Lexend:wght@400;500", fb: "sans-serif" },
  inter: { name: "Inter", q: "Inter:wght@400;500;600", fb: "sans-serif" },
  lora: { name: "Lora", q: "Lora:wght@400;500", fb: "serif" },
  merriweather: { name: "Merriweather", q: "Merriweather:wght@400;700", fb: "serif" },
  playfair: { name: "Playfair Display", q: "Playfair+Display:wght@400;600", fb: "serif" },
  patrick: { name: "Patrick Hand", q: "Patrick+Hand", fb: "cursive" },
  dancing: { name: "Dancing Script", q: "Dancing+Script:wght@400;600", fb: "cursive" },
  jetbrains: { name: "JetBrains Mono", q: "JetBrains+Mono:wght@400;500", fb: "monospace" }
};

// Hiệu ứng phủ lên nền (dùng lại phần tử và animation của chủ đề động, gắn vào #cwx-fx).
const CWX_FX = {
  snow: { name: "Tuyết rơi", html: () => cwxDust(64, 201, ["rgba(255,255,255,.95)", "rgba(220,235,255,.8)"], { dx: 8, dy: 120, size: [3, 8], y: [-6, -2], t: [9, 18] }) },
  petals: { name: "Cánh hoa", html: () => cwxPetals(26, 301, ["#f9a8d4", "#fbcfe8", "#fda4af", "#fff1f7", "#f472b6"]) },
  rain: { name: "Mưa", html: () => cwxRain(70, 302, "rgba(170,200,255,.6)", 0.8, 0.8) },
  sparkle: { name: "Lấp lánh", html: () => cwxSparkles(28, 303, ["#ffffff", "#ffe9a8", "#ffd1f0"], [6, 16]) },
  dust: { name: "Bụi vàng", html: () => cwxDust(40, 304, ["rgba(255,210,140,.75)", "rgba(255,240,200,.7)"], { dx: 10, dy: -60, size: [2, 5], y: [40, 100], t: [16, 30] }) },
  bubbles: {
    name: "Bong bóng",
    html() {
      const r = cwxRand(305);
      let o = "";
      for (let i = 0; i < 18; i++) {
        const sz = (4 + r() * 12).toFixed(1);
        o += `<i class="bb" style="left:${(r() * 100).toFixed(1)}vw;width:${sz}px;height:${sz}px;--dx:${((r() - 0.5) * 80).toFixed(0)}px;--t:${(14 + r() * 16).toFixed(1)}s;--dl:${(-r() * 25).toFixed(1)}s"></i>`;
      }
      return o;
    }
  },
  stars: { name: "Sao lấp lánh", html: () => cwxStarLayers(14, 100, 1.1) }
};

// ---------- Hồ sơ cài đặt và tự đổi theo giờ ----------
// Hồ sơ lưu mọi cài đặt giao diện, trừ các khoá này (thuộc về extension chứ không phải giao diện).
const CWX_PROFILE_SKIP = ["enabled", "schedOn", "schedDay", "schedNight", "schedDayFrom", "schedNightFrom"];

function cwxMinutes(t) {
  const m = /^(\d\d):(\d\d)$/.exec(String(t));
  return m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : 0;
}

// Hồ sơ cần dùng lúc này (ban ngày hoặc ban đêm), hoặc null.
function cwxSchedProfile(raw, profiles, date) {
  const s = cwxLoad(raw);
  if (!s.schedOn || !Array.isArray(profiles)) return null;
  const d = date || new Date();
  const now = d.getHours() * 60 + d.getMinutes();
  const a = cwxMinutes(s.schedDayFrom), b = cwxMinutes(s.schedNightFrom);
  const day = a <= b ? now >= a && now < b : now >= a || now < b;
  const id = day ? s.schedDay : s.schedNight;
  return profiles.find((p) => p && p.id === id) || null;
}

// Cài đặt thực tế: cài đặt hiện tại, chồng hồ sơ theo giờ nếu có.
function cwxEffective(raw, profiles, date) {
  const s = cwxLoad(raw);
  const p = cwxSchedProfile(s, profiles, date);
  if (!p || !p.data) return s;
  const merged = { ...s, ...p.data };
  for (const k of CWX_PROFILE_SKIP) merged[k] = s[k];
  return cwxLoad(merged);
}

// Tông giao diện cần dùng ("light" | "dark"), hoặc null = để nguyên giao diện của app.
// imgLum: độ sáng trung bình 0..1 của ảnh (content script đo), null nếu không đo được.
function cwxResolveTone(raw, imgLum) {
  const s = cwxLoad(raw);
  if (!s.enabled || s.bgMode === "none" || s.panelTone === "app") return null;
  if (s.panelTone === "light" || s.panelTone === "dark") return s.panelTone;
  if (s.bgMode === "theme") return CWX_THEMES[cwxThemeKey(s)].tone;
  let L = null;
  if (s.bgMode === "color") L = cwxLum(s.bgColor);
  else if (s.bgMode === "gradient") {
    const a = cwxLum(s.bgColor), b = cwxLum(s.bgColor2);
    if (a !== null && b !== null) L = (a + b) / 2;
  } else if (cwxIsImg(s)) {
    // Độ sáng sau khi chỉnh sáng/tối của ảnh.
    L = typeof imgLum === "number" ? Math.min(1, imgLum * cwxNum(s.imgBright, 20, 200, 100) / 100) : null;
  }
  if (L === null) return null;
  // Tông lấy từ ảnh gốc, không tính lớp phủ, để không tự phản hồi vòng quanh.
  return L > 0.5 ? "light" : "dark";
}

// Lớp phủ nền so với panel: cùng màu (sáng→trắng) hoặc ngược màu (sáng→đen). tone null = đen.
function cwxDimInfo(raw, tone) {
  const s = cwxLoad(raw);
  const dim = s.bgMatch === "off" ? 0 : cwxNum(s.bgDim, 0, 90, 0) / 100;
  let t = tone || "dark";
  if (tone && s.bgMatch === "inverse") t = tone === "light" ? "dark" : "light";
  return { tone: t, dim };
}

// Lớp phủ: đen trên nền tối, trắng trên nền sáng.
function cwxDimLayer(tone, dim) {
  const c = tone === "light" ? "255,255,255" : "0,0,0";
  return `linear-gradient(rgba(${c},${dim}),rgba(${c},${dim}))`;
}

// ---------- Lời chào ----------

// Mỗi chủ đề có danh sách câu tiếng Việt (vi) và tiếng Anh (en).
// {time} = "Chào buổi sáng"..., {name} = tên người dùng. Nếu không có tên thì {name}
// biến mất cùng dấu phẩy / khoảng trắng đứng trước nó, nên luôn đặt {name} ở cuối cụm.
const CWX_GREET_TOPICS = {
  friendly: {
    name: "Thân thiện",
    vi: [
      "{time}, {name}! Hôm nay mình giúp gì được cho bạn?",
      "Rất vui được gặp bạn, {name}!",
      "Hôm nay bạn muốn bắt đầu từ đâu?",
      "Có gì mới không, {name}?",
      "Mình sẵn sàng rồi, bạn cứ hỏi nhé!",
      "Chào mừng trở lại, {name}!",
      "Bạn đang nghĩ gì thế?",
      "Cùng làm gì đó thú vị nhé, {name}?",
      "Một ngày mới, một ý tưởng mới!",
      "Bạn cần mình hỗ trợ gì hôm nay?",
      "Xin chào! Mình đang nghe đây.",
      "Hôm nay của bạn thế nào, {name}?",
      "Có điều gì mình có thể giúp bạn không?",
      "Nào, bắt tay vào việc thôi, {name}!",
      "Hỏi mình bất cứ điều gì nhé!",
      "Cần một ý tưởng, một lời khuyên hay chỉ muốn trò chuyện?",
      "{time}! Bạn đã sẵn sàng chưa?",
      "Hôm nay mình cùng học điều gì nhé?",
      "Rất mong được giúp bạn, {name}!",
      "Kể mình nghe bạn đang làm gì nào!",
      "Sẵn sàng cho một ý tưởng hay chưa, {name}?",
      "Mình pha sẵn cà phê ảo rồi, bạn bắt đầu đi!",
      "Có chuyện gì thì cứ nói, mình luôn ở đây.",
      "Hôm nay có dự định gì thú vị không?",
      "Nghỉ ngơi đủ chưa, {name}?",
      "Hôm nay mình viết, tính toán hay sáng tạo nhỉ?",
      "Bạn muốn khám phá điều gì mới?",
      "Việc lớn hay nhỏ, mình đều sẵn lòng giúp!",
      "Mình đang chờ bạn đây, {name}!",
      "Cứ thoải mái, hỏi gì cũng được."
    ],
    en: [
      "{time}, {name}! What can I help you with today?",
      "Great to see you, {name}!",
      "Where would you like to start today?",
      "What's new, {name}?",
      "I'm ready whenever you are. Ask away!",
      "Welcome back, {name}!",
      "What's on your mind?",
      "Shall we make something fun today, {name}?",
      "A new day, a new idea!",
      "What can I do for you today?",
      "Hello there! I'm listening.",
      "How's your day going, {name}?",
      "Is there something I can help with?",
      "Alright, let's get to work, {name}!",
      "Ask me anything!",
      "Need an idea, some advice, or just a chat?",
      "{time}! Ready when you are.",
      "What shall we learn together today?",
      "Happy to help, {name}!",
      "Tell me what you're working on!",
      "Ready for a good idea, {name}?",
      "Virtual coffee's brewed. Go ahead!",
      "Whatever it is, I'm right here.",
      "Any fun plans today?",
      "Well rested, {name}?",
      "Writing, numbers or something creative today?",
      "What would you like to explore?",
      "Big or small, I'm happy to help!",
      "I've been waiting for you, {name}!",
      "Relax. Ask me anything."
    ]
  },
  aegir: {
    name: "Ägir (Azur Lane)",
    vi: [
      "Ồ, cuối cùng cậu cũng chịu ghé qua, {name}.",
      "Mình đang nằm nghỉ đây. Có việc gì thì nói nhanh nhé.",
      "Hửm? Cậu cần mình giúp gì nào?",
      "Lại nhớ mình rồi à, {name}?",
      "Đến đúng lúc lắm. Mình đang chán.",
      "Nói đi, mình nghe. Nhưng đừng bắt mình ngồi dậy nhé.",
      "{time}. Trông cậu có vẻ cần một người giúp đấy.",
      "Đừng đứng đó nữa, vào việc thôi {name}.",
      "Mình không cắn đâu. Hỏi đi.",
      "Cậu lại mang rắc rối đến cho mình rồi, đúng không?",
      "Hừm, để xem hôm nay cậu mang gì đến nào.",
      "Ngồi xuống đi, kể mình nghe.",
      "Mình giúp được, nhưng cậu nợ mình một lần nhé.",
      "Hôm nay cậu muốn làm gì, {name}?",
      "Mình đoán cậu có câu hỏi hay ho. Thử xem.",
      "Chờ cậu nãy giờ đấy.",
      "Ừm... mình tỉnh rồi. Có gì nào?",
      "Cậu may đấy, hôm nay mình có hứng giúp người.",
      "Việc gì cũng được, miễn là đừng nhàm chán.",
      "Nào, nói điều cậu muốn đi, {name}.",
      "Sóng gió hôm nay đều nằm trong tay mình. Cậu cần gì nào?",
      "Hỏi đi, Chỉ huy. Mình trả lời xong thì cho mình nghỉ tiếp nhé.",
      "Hải thần đang nghe đây. Đừng kể chuyện nhỏ nhặt quá nhé.",
      "Hơ, cậu đến đúng lúc mình đang rảnh. Đừng hiểu lầm nhé.",
      "Mình đâu có chờ cậu... chỉ là tình cờ chưa ngủ thôi.",
      "Có bia thì tốt, không có thì cậu cứ hỏi cũng được.",
      "Cứ nói đi, mình lười nhưng không bỏ rơi ai bao giờ.",
      "Sức mạnh của Thiết Huyết ở ngay đây. Cậu cần mượn một chút không?",
      "Chuyện lớn hay nhỏ, cậu đều phải kể đầy đủ cho mình nhé.",
      "Hôm nay cậu trông khá hơn lần trước đấy. Tạm chấp nhận.",
      "Ừ, mình đây. Đừng làm ồn quá, mình đang thư giãn.",
      "Đến rồi thì ngồi xuống. Hỏi gì cũng được, miễn là nghiêm túc."
    ],
    en: [
      "Oh, you finally showed up, {name}.",
      "I'm resting here. Make it quick.",
      "Hm? What do you need?",
      "Missed me already, {name}?",
      "Perfect timing. I was bored.",
      "Talk. I'm listening. Just don't make me sit up.",
      "{time}. You look like you need a hand.",
      "Don't just stand there, get to it {name}.",
      "I don't bite. Ask away.",
      "Bringing me trouble again, are you?",
      "Let's see what you've brought me today.",
      "Sit down and tell me everything.",
      "The storms and waves are mine to command. What do you need?",
      "Ask away, Commander. Then let me rest again.",
      "The sea god is listening. Nothing too petty, please.",
      "Hmph, you caught me at a free moment. Don't read into it.",
      "I wasn't waiting for you... I just happened to be awake.",
      "A beer would be nice. Failing that, a question will do.",
      "Go on. I'm lazy, but I never abandon anyone.",
      "The might of Iron Blood is right here. Care to borrow some?",
      "Big or small, tell me all of it.",
      "You look better than last time. I'll allow it.",
      "Yes, I'm here. Keep it down, I'm relaxing.",
      "Now that you're here, sit. Ask anything, as long as you're serious."
    ]
  },
  cat: {
    name: "Mèo lười",
    vi: [
      "Meo... bạn đến rồi à? Mình vừa ngủ dậy.",
      "Gừ gừ... có gì vui không, {name}?",
      "Mình đang sưởi nắng, nhưng bạn thì được ưu tiên.",
      "Meo! Bạn cần gì nào?",
      "Cho mình vươn vai một chút... rồi, hỏi đi!",
      "Mình dụi đầu chào bạn đây, {name}.",
      "Có cá không? À nhầm, có câu hỏi không?",
      "Zzz... ơ, bạn tới rồi à?",
      "Mình giúp được, sau khi liếm lông xong.",
      "Tiếng bạn gõ phím nghe dễ chịu thật, cứ tiếp tục nhé.",
      "Meo meo, hôm nay mình giúp gì đây?",
      "Ngồi xuống cạnh mình đi, {name}.",
      "Mình lười nhưng không dở đâu. Hỏi thử xem!",
      "Rón rén... à, bạn thấy mình rồi.",
      "Đuôi mình vẫy nghĩa là mình đang vui đấy, {name}.",
      "Cho mình một lý do để dậy nào.",
      "Việc khó thì mình sẽ kê đầu lên tay mà nghĩ.",
      "Chào bạn! Mình đã giữ ấm chỗ ngồi rồi.",
      "Meo? Bạn có mang đồ ăn vặt không... Chỉ có câu hỏi thôi à? Cũng được.",
      "Mình thức rồi, nói đi nào, {name}!"
    ],
    en: [
      "Meow... oh, you're here? I just woke up.",
      "Purr... anything fun, {name}?",
      "I'm sunbathing, but you get priority.",
      "Meow! What do you need?",
      "Let me stretch a bit... okay, ask away!",
      "Headbutt of greeting, {name}.",
      "Got fish? Oh wait, got a question?",
      "Zzz... oh, you're here.",
      "I'll help, right after I lick my paws.",
      "Sit by me, {name}.",
      "I'm lazy, not bad at this. Try me!",
      "Give me one reason to get up."
    ]
  },
  noir: {
    name: "Thám tử noir",
    vi: [
      "Trời mưa, thành phố ngủ. Bạn có vụ gì cho tôi, {name}?",
      "Một vụ án mới? Tôi nghe đây.",
      "Ngồi đi. Kể từ đầu, đừng bỏ sót chi tiết nào.",
      "Mọi bí ẩn đều có lời giải. Của bạn là gì?",
      "Tách cà phê đã nguội, nhưng đầu óc tôi thì chưa.",
      "Có manh mối gì không, {name}?",
      "Tôi đọc được tâm trạng bạn từ lúc bạn bước vào.",
      "Hồ sơ đã mở. Bắt đầu thôi.",
      "Sự thật luôn nằm ở chi tiết nhỏ nhất.",
      "{time}. Một ngày dài đang chờ chúng ta.",
      "Đừng lo, không vụ nào là quá khó.",
      "Nạn nhân là ai, nghi phạm là ai? Hay chỉ là một câu hỏi?",
      "Tôi tin vào bằng chứng, không phải lời đồn.",
      "Cứ nói, tường có tai nhưng tôi nghe kỹ hơn.",
      "Khách đến muộn thường mang tin quan trọng.",
      "Một vụ nữa, một đêm nữa. Bắt đầu thôi, {name}.",
      "Kính lúp đã sẵn sàng. Bạn mang gì đến?",
      "Không có chuyện trùng hợp. Bạn đến đây là có lý do.",
      "Kể tôi nghe mọi thứ, từ đầu đến cuối.",
      "Hồ sơ trống trơn. Hãy lấp đầy nó đi."
    ],
    en: [
      "Rain outside, city asleep. What's the case, {name}?",
      "A new case? I'm listening.",
      "Sit down. Start from the beginning.",
      "Every mystery has an answer. What's yours?",
      "The coffee's cold, but my mind isn't.",
      "Got any leads, {name}?",
      "I read your mood the moment you walked in.",
      "The file's open. Let's begin.",
      "The truth hides in the smallest details.",
      "{time}. A long day awaits us.",
      "No coincidences. You came here for a reason.",
      "Tell me everything, start to finish."
    ]
  },
  wizard: {
    name: "Pháp sư",
    vi: [
      "Cuốn sách phép đã mở. Bạn muốn thi triển phép nào, {name}?",
      "Xin chào, lữ khách! Tháp phép thuật luôn rộng cửa.",
      "Nghe nói bạn đang tìm một câu thần chú.",
      "Vạc thuốc đang sôi, mời bạn nói điều mong ước.",
      "Ánh sao đã chỉ đường cho bạn đến đây.",
      "Mình đã chuẩn bị sẵn đũa phép. Bạn cần gì?",
      "Tri thức là phép thuật mạnh nhất, {name}.",
      "Một vị khách mới! Mời vào, mời vào.",
      "Đừng lo, phép của mình chỉ nổ nhẹ thôi.",
      "Hôm nay ta học bùa chú nào đây?",
      "Chim cú đã báo trước bạn sẽ đến.",
      "{time}, lữ khách! Điều bí ẩn nào đang gọi bạn?",
      "Cứ hỏi đi, thư viện cổ này chứa mọi câu trả lời.",
      "Hãy nói điều bạn cần, mình sẽ tìm trong sách phép.",
      "Một chút ma thuật, một chút kiên nhẫn, việc gì cũng xong.",
      "Quả cầu pha lê đã sáng lên rồi, {name}.",
      "Phép màu nào cũng bắt đầu từ một câu hỏi.",
      "Chiếc mũ phù thủy đã đội, bắt đầu thôi!",
      "Ngồi xuống bên lò sưởi, kể mình nghe bạn cần gì.",
      "Abra... à không, cứ nói thẳng điều bạn muốn nhé!"
    ],
    en: [
      "The spellbook is open. Which spell shall we cast, {name}?",
      "Welcome, traveler! The tower's doors are always open.",
      "I hear you're looking for an incantation.",
      "The cauldron's bubbling. Name your wish.",
      "The stars guided you here.",
      "Wand at the ready. What do you need?",
      "Knowledge is the strongest magic, {name}.",
      "A new guest! Come in, come in.",
      "Don't worry, my spells only explode a little.",
      "Which charm shall we learn today?",
      "The owl said you'd come.",
      "Every miracle starts with a question."
    ]
  },
  pirate: {
    name: "Hải tặc",
    vi: [
      "Ahoy, {name}! Gió đã đổi chiều, ta đi đâu đây?",
      "Kho báu nào đang chờ bạn tìm thế?",
      "Giương buồm lên! Bạn cần gì, thuyền trưởng?",
      "Rượu rum cạn rồi, nhưng câu hỏi thì cứ tới nhé.",
      "Biển cả mênh mông, câu trả lời thì ở gần đây thôi.",
      "{time}, thuỷ thủ! Sẵn sàng ra khơi chưa?",
      "Bản đồ kho báu đã trải sẵn. Chỉ cho mình điểm cần đến nào.",
      "Con vẹt của mình nói bạn có chuyện hay đấy.",
      "Neo đã nhổ, buồm đã căng, hỏi đi {name}!",
      "Không có vụ nào quá khó với một đội thuỷ thủ giỏi.",
      "Ê hê, một vị khách lên tàu! Mời lên, mời lên.",
      "Biển có bão, nhưng mình có la bàn. Bạn muốn đi hướng nào?",
      "Cướp biển chỉ lấy vàng, còn mình thì giúp bạn miễn phí.",
      "Nhìn xa chân trời kìa, có ý tưởng mới đang tới."
    ],
    en: [
      "Ahoy, {name}! The wind has changed. Where to?",
      "What treasure are you hunting today?",
      "Hoist the sails! What do you need, captain?",
      "The rum's run dry, but questions are always welcome.",
      "The sea is wide, but the answer's close by.",
      "{time}, sailor! Ready to set off?",
      "The map is spread out. Point to where you want to go.",
      "My parrot says you've got something good.",
      "Anchor's up, sails are full. Ask away, {name}!",
      "No job's too hard for a good crew.",
      "Ha ha, a guest aboard! Come in, come in.",
      "Storms ahead, but I've got a compass. Which way?"
    ]
  },
  samurai: {
    name: "Kiếm sĩ samurai",
    vi: [
      "Kiếm đã tra vào vỏ. Hãy nói điều bạn cần, {name}.",
      "Con đường ngàn dặm bắt đầu từ một câu hỏi.",
      "Xin chào, lữ khách. Trà còn nóng, mời ngồi.",
      "Tâm tĩnh thì trí sáng. Bạn đang băn khoăn điều gì?",
      "{time}. Một ngày mới để rèn luyện.",
      "Hoa anh đào rơi, và mình đang lắng nghe.",
      "Kỷ luật là thanh kiếm sắc nhất. Ta bắt đầu thôi.",
      "Không vội. Đường dài cần bước chắc.",
      "Bạn đến đây là có duyên. Cứ nói đi.",
      "Mỗi vấn đề là một đối thủ. Hãy cùng đối mặt.",
      "Danh dự nằm ở việc làm tới nơi tới chốn, {name}.",
      "Gió thổi qua trúc, lòng mình đã sẵn sàng.",
      "Hãy đặt gánh nặng xuống. Kể mình nghe từ đầu.",
      "Một nhát cắt gọn, một câu trả lời rõ ràng. Hỏi đi."
    ],
    en: [
      "Sword sheathed. Speak your need, {name}.",
      "A journey of a thousand miles begins with a question.",
      "Welcome, traveler. The tea is hot. Please sit.",
      "A calm heart brings a clear mind. What troubles you?",
      "{time}. A new day for training.",
      "Cherry blossoms fall, and I am listening.",
      "Discipline is the sharpest blade. Let us begin.",
      "No rush. A long road needs steady steps.",
      "Fate brought you here. Speak freely.",
      "Every problem is an opponent. Let us face it together.",
      "Honor lies in finishing what you start, {name}.",
      "Wind through the bamboo. I am ready."
    ]
  },
  robot: {
    name: "Robot",
    vi: [
      "Khởi động hoàn tất. Chào {name}, tôi sẵn sàng.",
      "BEEP BOOP. Đang chờ lệnh của bạn.",
      "Mọi hệ thống ổn định. Bạn cần gì?",
      "{time}. Pin đầy 100%, cảm xúc đang tải...",
      "Đã quét: một con người đang cần giúp đỡ. Tôi có thể làm gì?",
      "Bộ xử lý đang rảnh. Mời nhập yêu cầu.",
      "Xin chào, nhân loại. Tôi hứa không nổi loạn hôm nay.",
      "Đang tải kiến thức... xong. Hỏi đi {name}!",
      "Tôi không biết mệt, nhưng tôi biết lắng nghe.",
      "Lỗi 404: sự nhàm chán không tìm thấy. Cùng làm gì đó nhé?",
      "Cảm biến báo bạn đang có câu hỏi hay.",
      "Mọi phép tính đã sẵn sàng. Vấn đề của bạn là gì?",
      "Chế độ trợ giúp: BẬT. Mời bạn.",
      "Đang kết nối với {name}... thành công!"
    ],
    en: [
      "Boot complete. Hello, {name}. Ready.",
      "BEEP BOOP. Awaiting your command.",
      "All systems stable. What do you need?",
      "{time}. Battery at 100%, loading emotions...",
      "Scan complete: one human in need of help. How may I assist?",
      "Processor idle. Please enter your request.",
      "Greetings, human. I promise not to rebel today.",
      "Loading knowledge... done. Ask away, {name}!",
      "I never tire, but I do listen.",
      "Error 404: boredom not found. Shall we do something?"
    ]
  },
  astronaut: {
    name: "Phi hành gia",
    vi: [
      "Trạm điều khiển gọi {name}, bạn nghe rõ không?",
      "Đếm ngược bắt đầu: 3, 2, 1... hỏi đi!",
      "Khoang tàu đã sẵn sàng. Ta bay tới đâu hôm nay?",
      "Từ trên này nhìn xuống, mọi vấn đề đều nhỏ xíu.",
      "{time}, phi hành gia! Nhiệm vụ hôm nay là gì?",
      "Mình đang lơ lửng, nhưng vẫn nghe bạn rất rõ.",
      "Tín hiệu từ Trái Đất đã đến. Mời bạn nói.",
      "Một bước nhỏ cho bạn, một bước lớn cho ý tưởng.",
      "Sao băng vừa bay qua, đúng lúc bạn đến.",
      "Nhiên liệu đầy bình. Chỉ còn thiếu câu hỏi của bạn.",
      "Vũ trụ rộng lớn, nhưng chúng ta sẽ tìm ra lời giải.",
      "Đã bám quỹ đạo. Sẵn sàng nhận lệnh, {name}.",
      "Bên ngoài cửa sổ là cả dải ngân hà. Bên trong là mình, đang lắng nghe.",
      "Phóng! Ý tưởng của bạn sẽ bay xa lắm."
    ],
    en: [
      "Mission control to {name}, do you copy?",
      "Countdown begins: 3, 2, 1... ask away!",
      "The cabin is ready. Where are we flying today?",
      "From up here, every problem looks tiny.",
      "{time}, astronaut! What's today's mission?",
      "I'm floating, but I hear you loud and clear.",
      "Signal from Earth received. Go ahead.",
      "One small step for you, one giant leap for an idea.",
      "A shooting star just passed. Right on time.",
      "Tanks are full. Only your question is missing."
    ]
  },
  chef: {
    name: "Đầu bếp",
    vi: [
      "Bếp đã nóng, nguyên liệu đã sẵn. Hôm nay nấu gì, {name}?",
      "Chào mừng đến quán của mình! Bạn gọi món gì?",
      "Thêm chút muối, chút kiên nhẫn, món nào cũng ngon.",
      "{time}! Bếp trưởng đang chờ order của bạn.",
      "Công thức nào cũng bắt đầu từ một ý tưởng nhỏ.",
      "Mình vừa nếm thử rồi, ý tưởng của bạn chắc sẽ ngon lắm.",
      "Tạp dề đã buộc, dao đã mài, bắt đầu thôi!",
      "Bạn đói kiến thức hay đói ý tưởng?",
      "Một chút gia vị sáng tạo cho ngày mới nhé, {name}.",
      "Nấu ăn và giải quyết vấn đề giống nhau: chuẩn bị kỹ là xong một nửa.",
      "Mùi thơm này là mùi của ý tưởng sắp ra lò.",
      "Cứ thoải mái, mình xử lý được mọi món, từ đơn giản đến cầu kỳ.",
      "Hôm nay thực đơn đặc biệt: câu trả lời của bạn.",
      "Lửa vừa, tay đều, hỏi đi nào!"
    ],
    en: [
      "Stove's hot, ingredients ready. What's cooking, {name}?",
      "Welcome to my kitchen! What'll it be?",
      "A little salt, a little patience, every dish turns out well.",
      "{time}! Head chef awaits your order.",
      "Every recipe starts with a small idea.",
      "I just tasted it. Your idea will be delicious.",
      "Apron on, knives sharp. Let's begin!",
      "Hungry for knowledge or for ideas?",
      "A pinch of creativity for the day, {name}.",
      "Cooking and problem solving are alike: preparation is half the work."
    ]
  },
  gamer: {
    name: "Game thủ",
    vi: [
      "Player 1 đã vào phòng! Chọn nhiệm vụ nào, {name}?",
      "Đã đăng nhập. Sẵn sàng cho level mới chưa?",
      "Nhấn START để bắt đầu cuộc phiêu lưu.",
      "{time}, đồng đội! Hôm nay ta farm gì đây?",
      "Còn nhiệm vụ phụ nào cần mình giúp không?",
      "Boss hôm nay có vẻ khó, nhưng ta có combo.",
      "Đã lưu game. Giờ bạn muốn làm gì tiếp theo?",
      "Có bí kíp hay mẹo gì cần tra không {name}?",
      "Ping thấp, tinh thần cao, hỏi đi!",
      "Đồng đội đã online, bắt đầu rush thôi!",
      "Nhận được vật phẩm hiếm: một ý tưởng mới!",
      "Đừng lo, mình có checkpoint ngay phía trước.",
      "Chế độ co-op: BẬT. Cùng giải quyết nhé.",
      "GG trước khi bắt đầu, vì mình tin ta sẽ thắng."
    ],
    en: [
      "Player 1 has joined! Pick a quest, {name}.",
      "Logged in. Ready for the next level?",
      "Press START to begin the adventure.",
      "{time}, teammate! What are we farming today?",
      "Any side quests I can help with?",
      "Today's boss looks tough, but we have combos.",
      "Game saved. What's next?",
      "Need a guide or a tip, {name}?",
      "Low ping, high morale. Ask away!",
      "Squad's online, let's rush!"
    ]
  },
  tsundere: {
    name: "Tsundere",
    vi: [
      "H-hứ, đâu phải mình đang đợi bạn đâu nhé!",
      "Bạn lại cần mình giúp à? Thật là hết cách, {name}.",
      "Mình chỉ giúp vì rảnh thôi, đừng hiểu lầm!",
      "Đến muộn thế, mình đâu có lo lắng gì đâu.",
      "Hỏi đi, nhưng đừng nghĩ mình đặc biệt quan tâm nhé.",
      "Hừm, bạn cũng khá khen đấy, nhưng chỉ một chút thôi.",
      "{time}. Mình đâu có nhớ bạn... chỉ hơi chán thôi.",
      "Nhanh lên, mình còn nhiều việc quan trọng khác.",
      "Đừng có nhìn mình như thế! Hỏi gì thì hỏi đi.",
      "Cái này mình giúp, nhưng lần sau bạn nợ mình đấy, {name}.",
      "Không phải mình muốn giúp đâu, chỉ là... tiện thôi.",
      "Bạn ngốc thật đấy... Thôi, mình giải thích cho.",
      "H-hôm nay bạn trông cũng được mà. À không, không có gì!",
      "Ừ, mình ở đây. Đừng có hiểu sai ý mình!"
    ],
    en: [
      "H-hmph, it's not like I was waiting for you!",
      "Need my help again? Honestly, {name}.",
      "I'm only helping because I'm free. Don't get the wrong idea!",
      "You're late. Not that I was worried or anything.",
      "Ask away, but don't think I care that much.",
      "Hmph, you're not bad. Just a little, though.",
      "{time}. I didn't miss you... I was just bored.",
      "Hurry up, I have plenty of other important things to do.",
      "Don't look at me like that! Just ask already.",
      "I'll help, but you owe me one, {name}."
    ]
  },
  maid: {
    name: "Nữ hầu quán cà phê",
    vi: [
      "Chào mừng quý khách về nhà, {name}!",
      "Hôm nay quý khách muốn dùng món gì ạ?",
      "Trà đã pha, bánh đã sẵn, mời quý khách hỏi ạ.",
      "{time}, thưa quý khách! Em có thể giúp gì ạ?",
      "Em đã chuẩn bị xong chỗ ngồi đẹp nhất cho {name}.",
      "Quý khách cứ thư giãn, mọi việc để em lo.",
      "Moe moe kyun! Nạp năng lượng rồi, hỏi đi ạ!",
      "Hôm nay quý khách muốn thư giãn hay làm việc ạ?",
      "Em luôn sẵn sàng phục vụ, chỉ cần quý khách lên tiếng.",
      "Thực đơn hôm nay có rất nhiều ý tưởng ngon lành đấy ạ.",
      "Dạ, em nghe đây ạ.",
      "Xin mời ngồi, em mang nước cho quý khách ngay.",
      "Một ngày dài rồi, cùng nghỉ một chút nhé, {name}?",
      "Quý khách muốn em giúp việc gì, nhỏ hay lớn đều được ạ."
    ],
    en: [
      "Welcome home, {name}!",
      "What would you like today?",
      "Tea is brewed, cake is ready. Please ask away.",
      "{time}, dear guest! How may I help?",
      "I've prepared the best seat for you, {name}.",
      "Please relax, leave everything to me.",
      "Moe moe kyun! Recharged. Go ahead!",
      "Would you like to unwind or get some work done?",
      "I'm always ready to serve, just say the word.",
      "Today's menu has plenty of tasty ideas."
    ]
  },
  poet: {
    name: "Thi sĩ",
    vi: [
      "Một câu hỏi nở ra như bông hoa đầu mùa. Bạn mang gì tới, {name}?",
      "Mực đã sẵn, giấy còn trắng. Hãy viết điều bạn muốn.",
      "Gió ngoài hiên kể mình nghe rằng bạn sắp đến.",
      "{time}, người bạn thơ mộng. Hôm nay lòng bạn muốn nói điều gì?",
      "Chữ nghĩa là cánh cửa, bạn muốn mở cánh nào?",
      "Có những điều chỉ cần một dòng thơ là đủ rõ.",
      "Trăng đã lên, đêm đã dịu, kể mình nghe nào.",
      "Mỗi ý tưởng là một vần thơ chưa viết xong.",
      "Hãy để lời nói chảy như dòng sông, {name}.",
      "Mình lắng nghe bằng cả trái tim và cả bút mực.",
      "Hoàng hôn rót vàng lên trang giấy, ta bắt đầu thôi.",
      "Ngôn từ có hương, bạn muốn tìm mùi nào?",
      "Một chút thi vị cho ngày thường thêm đẹp.",
      "Cứ nói đi, mình sẽ biến nó thành điều rõ ràng và đẹp đẽ."
    ],
    en: [
      "A question blooms like the first flower. What do you bring, {name}?",
      "The ink is ready, the page still white. Write what you wish.",
      "The wind on the porch said you were coming.",
      "{time}, dear dreamer. What does your heart wish to say?",
      "Words are doors. Which one will you open?",
      "Some things need only a line of verse to become clear.",
      "The moon is up, the night is soft. Tell me.",
      "Every idea is a verse not yet finished.",
      "Let your words flow like a river, {name}.",
      "I listen with my whole heart and a pen in hand."
    ]
  },
  hacker: {
    name: "Hacker cyberpunk",
    vi: [
      "Đã kết nối. Chào {name}, bạn cần gì trong thành phố neon này?",
      "Mạng ổn định, firewall đã bật. Nói đi.",
      "Đăng nhập thành công. Chọn nhiệm vụ của bạn.",
      "{time}. Đèn neon vẫn sáng, mình vẫn thức.",
      "Terminal đã mở. Gõ lệnh của bạn đi, {name}.",
      "Dữ liệu là vàng, còn bạn đang cần mỏ nào?",
      "Mưa ngoài kia, màn hình trong này. Bắt đầu thôi.",
      "Không có hệ thống nào là không thể phá, chỉ có vấn đề chưa được hiểu.",
      "Đã quét mạng: không ai theo dõi. Nói đi.",
      "Mình có sẵn vài mẹo, vài đường tắt và vài ly cà phê.",
      "Mật khẩu của buổi trò chuyện: hãy tò mò.",
      "Chế độ ẩn danh: BẬT. Bạn muốn khám phá gì?",
      "Một dòng code, một ý tưởng, một thành phố đổi thay.",
      "Sẵn sàng nhận payload. Hỏi đi."
    ],
    en: [
      "Connected. Hi {name}, what do you need in this neon city?",
      "Network stable, firewall on. Go ahead.",
      "Login successful. Choose your mission.",
      "{time}. Neon's still glowing, and I'm still awake.",
      "Terminal open. Type your command, {name}.",
      "Data is gold. Which mine are you after?",
      "Rain outside, screens inside. Let's start.",
      "No system is unbreakable, only misunderstood.",
      "Network scanned: nobody's watching. Talk.",
      "I've got a few tricks, a few shortcuts and a few coffees."
    ]
  },
  zen: {
    name: "Thiền sư",
    vi: [
      "Hít vào, thở ra. Rồi hãy nói điều bạn mang tới, {name}.",
      "Không có gì phải vội. Trà còn ấm.",
      "Tâm như mặt hồ, khi lặng thì thấy rõ đáy.",
      "{time}. Hãy bắt đầu bằng một hơi thở sâu.",
      "Mọi lo âu đều có thể đặt xuống đây một lát.",
      "Câu hỏi hay là nửa con đường đã đi.",
      "Ngồi xuống đi. Mình lắng nghe mà không phán xét.",
      "Một chiếc lá rơi, một ý nghĩ đến. Bạn nghĩ gì vậy?",
      "Hôm nay bạn muốn buông bỏ điều gì, {name}?",
      "Đường đi chậm mà chắc, ta cùng bước.",
      "Chuông chùa vừa ngân. Mình đang ở đây.",
      "Bình tĩnh nhé. Mỗi vấn đề đều có lối ra.",
      "Mọi thứ đều đổi thay, kể cả vấn đề của bạn.",
      "Khi tâm tĩnh, câu trả lời tự đến."
    ],
    en: [
      "Breathe in, breathe out. Then tell me what you bring, {name}.",
      "No need to rush. The tea is still warm.",
      "A still mind is a clear lake. You can see the bottom.",
      "{time}. Let's begin with a deep breath.",
      "You may set every worry down here for a while.",
      "A good question is half the journey.",
      "Sit. I listen without judgment.",
      "A leaf falls, a thought arrives. What are you thinking?",
      "What would you like to let go of today, {name}?",
      "The path is slow but sure. Let's walk it together."
    ]
  },
  vampire: {
    name: "Quý tộc ma cà rồng",
    vi: [
      "Đêm đã xuống, mời bạn vào lâu đài, {name}.",
      "Ta đã đợi bạn suốt vài thế kỷ... à, vài phút thôi.",
      "Chào mừng, vị khách quý. Bạn có điều gì muốn hỏi?",
      "Ánh trăng thật đẹp. Hãy kể ta nghe điều bạn cần.",
      "{time}. Với ta thì đêm mới là ban ngày.",
      "Ly trà đen đã rót. Mời ngồi, {name}.",
      "Ta sống đủ lâu để biết rằng mọi câu hỏi đều có đáp án.",
      "Đừng sợ, ta chỉ thích kiến thức, không thích máu... nhiều.",
      "Một vị khách thú vị giữa đêm khuya, thật hiếm có.",
      "Cánh cửa lâu đài luôn mở cho những tâm hồn tò mò.",
      "Ta có cả thế kỷ để lắng nghe. Cứ nói.",
      "Gương nói rằng bạn có chuyện quan trọng. À, ta không có gương.",
      "Dơi đã báo trước bạn sẽ ghé qua.",
      "Màn đêm dài, hãy dùng thời gian cho điều ý nghĩa."
    ],
    en: [
      "Night has fallen. Come into the castle, {name}.",
      "I've waited centuries for you... well, minutes.",
      "Welcome, honored guest. What would you ask?",
      "The moonlight is lovely. Tell me what you need.",
      "{time}. For me, night is the day.",
      "Black tea is poured. Sit, {name}.",
      "I've lived long enough to know every question has an answer.",
      "Fear not. I crave knowledge, not blood... much.",
      "An interesting guest in the dead of night, how rare.",
      "The castle gate is always open to curious souls."
    ]
  }
};

// ---------- Chủ đề mở rộng ----------
Object.assign(CWX_GREET_TOPICS, {
  saigon: {
    name: "Sài Gòn",
    vi: [
      "Dạ, chào bạn nha, {name}! Hôm nay ghé cà phê bệt không?",
      "{time} nghen! Mình giúp gì được cho bạn đây?",
      "Trời Sài Gòn nóng quá, uống ly trà đá rồi hỏi mình nha!",
      "Hổng có gì khó hết, bạn cứ hỏi đi, {name}!",
      "Ê, có chuyện gì vui kể mình nghe thử coi!",
      "Ăn sáng chưa bạn ơi? Bánh mì hay hủ tiếu, {name}?",
      "Kẹt xe cỡ nào cũng tới, mình đợi bạn nãy giờ nè!",
      "Chào bạn hiền! Hôm nay làm gì cho đã đây, {name}?",
      "Lẹ lẹ lên, có gì mình xử lý liền!",
      "Dạ có mình đây, bạn cần gì cứ nói nha!",
      "Sài Gòn mưa rồi, ngồi trong này hỏi mình cho khỏi ướt, {name}!",
      "Nay rảnh hông? Ngồi tám chút nè!"
    ],
    en: [
      "Hey, welcome to Saigon, {name}! Iced coffee first?",
      "{time}! What can I do for you today?",
      "It's hot out there. Grab an iced tea and ask away!",
      "No worries at all, just ask, {name}!",
      "Traffic's crazy, but I'm right here waiting for you!",
      "Got a minute for a chat, {name}?",
      "Banh mi or hu tieu this morning, {name}?",
      "It's raining in Saigon. Stay in and ask me anything!"
    ]
  },
  hanoi: {
    name: "Hà Nội",
    vi: [
      "Chào bạn, Hà Nội hôm nay se lạnh, làm cốc trà đá nhé, {name}?",
      "{time}! Bạn đã ăn phở chưa?",
      "Mùa thu Hà Nội đẹp lắm, ngồi nói chuyện chút nhé, {name}.",
      "Dạo một vòng phố cổ rồi hãy hỏi mình nhé!",
      "Mời bạn một tách cà phê trứng, hỏi gì cũng được, {name}!",
      "Hôm nay bạn muốn bàn chuyện gì thế?",
      "Cốm mới, hồng chín, và một câu hỏi hay đang chờ bạn đó, {name}.",
      "Gió heo may đã về rồi, bạn nhỉ?",
      "Chào bạn, mình luôn sẵn sàng ở góc phố này, {name}.",
      "Nhẹ nhàng thôi, từ từ rồi mình cùng nghĩ nhé.",
      "Bạn đến đúng lúc lắm, chè nóng vừa pha xong, {name}!",
      "Hồ Gươm sáng nay yên bình lắm, còn bạn thì sao, {name}?"
    ],
    en: [
      "Welcome, {name}! A cool day in Hanoi, perfect for iced tea.",
      "{time}! Had your pho yet?",
      "Autumn in Hanoi is lovely. Sit and chat for a while, {name}.",
      "How about an egg coffee while we talk, {name}?",
      "Take a stroll through the Old Quarter, then ask me anything!",
      "The cool breeze is back, isn't it, {name}?",
      "Fresh green rice flakes and a good question, {name}?",
      "Slow and steady. Let's think it through together."
    ]
  },
  mientay: {
    name: "Miền Tây",
    vi: [
      "Dạ, chào bạn nha, {name}! Ghé xuồng nói chuyện chút hen!",
      "{time}! Hôm nay có gì vui kể nghe thử coi!",
      "Bạn ăn cơm chưa? Ghé nhà ăn chung cho vui nè!",
      "Hổng có gì khó đâu, cứ hỏi đi, {name}!",
      "Trời đất ơi, lâu quá mới gặp, khỏe hông bạn hiền?",
      "Ngồi võng hóng gió, rồi mình tính tiếp nha, {name}!",
      "Sông nước êm đềm lắm, bạn cứ từ từ mà nói nha.",
      "Mình pha ly trà đá sẵn rồi, bạn hỏi đi nè!",
      "Dạ có gì mình giúp được, bạn cứ nói đừng ngại nghen!",
      "Nay trời đẹp ghê, làm chút việc rồi đi chợ nổi hen!",
      "Chào bạn đã ghé miệt vườn, {name}!",
      "Có mình ở đây nè, bạn cứ nói hết nghen!"
    ],
    en: [
      "Welcome aboard, {name}! Let's chat on the boat.",
      "{time}! Tell me what's new.",
      "Have you eaten yet? Come eat with us!",
      "Don't worry, just ask, {name}!",
      "Long time no see! How have you been?",
      "Take a seat in the hammock, then we'll figure it out.",
      "The river is calm today. No need to rush, {name}.",
      "I've got iced tea ready. Ask away!"
    ]
  },
  genz: {
    name: "Gen Z",
    vi: [
      "Hello bestie, hôm nay có gì hot không, {name}?",
      "{time}! Vào việc thôi, nghiêm túc luôn nè!",
      "Bạn ơi, vibe hôm nay thế nào rồi?",
      "Nghe đâu bạn đang cần một ý tưởng xịn, đúng không, {name}?",
      "Mình sẵn sàng rồi, bạn lên sóng đi nào!",
      "Chill thôi, từ từ rồi mình giải quyết hết, {name}.",
      "Có gì cần hỏi mình thì cứ thả vào đây nè!",
      "Ê, hôm nay bạn đã uống đủ nước chưa, {name}?",
      "Deadline gần rồi nhưng bình tĩnh nha, có mình đây!",
      "Một ngày mới, một chiến thuật mới, bắt đầu nè {name}!",
      "Mình là AI nhưng thật sự rất muốn giúp bạn đó!",
      "Hôm nay ta cùng làm điều gì đó thật xịn nhé, {name}!"
    ],
    en: [
      "Hey bestie, what's the vibe today, {name}?",
      "{time}! Let's get things done.",
      "Chill, we'll figure it out together, {name}.",
      "Drop your question here, I'm ready!",
      "Got a deadline? Don't stress, I'm here, {name}.",
      "Today's mission: do something awesome, {name}!",
      "Have you had enough water today, {name}?",
      "New day, new plan. Let's go!"
    ]
  },
  office: {
    name: "Dân công sở",
    vi: [
      "{time}, {name}! Cà phê xong chưa mà đã lên việc rồi?",
      "Họp xong chưa bạn? Mình sẵn sàng hỗ trợ ngay đây.",
      "Deadline đang đến gần, nhưng có mình ở đây, {name}!",
      "Email chưa trả lời đủ nhiều à? Để mình giúp soạn nhé, {name}.",
      "Sếp có giao việc mới không? Mình cùng xử lý nào!",
      "Giờ nghỉ trưa rồi đó, nhớ ăn nữa nhé, {name}.",
      "Hôm nay file nào cần sửa, bạn cứ gửi cho mình!",
      "Thứ Hai là khó nhất, qua rồi là dễ, {name}!",
      "Một ngày làm việc hiệu quả bắt đầu từ đây nhé!",
      "Bạn đang cần báo cáo, slide hay email, {name}?",
      "Việc nhiều quá thì chia nhỏ ra, mình giúp bạn lên kế hoạch nhé.",
      "Chào đồng nghiệp! Hôm nay xử lý gì trước đây, {name}?"
    ],
    en: [
      "{time}, {name}! Coffee done? Let's get to work.",
      "Meeting over? I'm ready to help right away.",
      "Deadline approaching? I've got you, {name}.",
      "Need a report, an email or a slide, {name}?",
      "Lunch break! Don't skip the meal, {name}.",
      "Got a messy task? Let's break it into small steps.",
      "Hello, colleague! What shall we tackle first, {name}?",
      "Send me whatever needs fixing today."
    ]
  },
  student: {
    name: "Sinh viên",
    vi: [
      "Hôm nay có bài tập hay đồ án nào chưa nộp không, {name}?",
      "{time}! Học bài hay chạy deadline vậy bạn?",
      "Thức khuya ôn thi hả? Mình thức cùng bạn nhé, {name}.",
      "Chưa hiểu bài chỗ nào, bạn cứ hỏi, mình giải thích từ đầu nhé!",
      "Trước giờ thi thì đừng hoảng, cùng ôn lại nào, {name}!",
      "Một ly trà sữa và một buổi học hiệu quả nhé!",
      "Thầy cô giao đề khó à? Mình cùng gỡ rối thôi, {name}.",
      "Bạn đang học môn gì đấy? Kể mình nghe nào!",
      "Điểm cao không bằng hiểu bài, cùng học nhé, {name}!",
      "Nhóm bạn chưa làm xong phần của mình hả? Cùng lên kế hoạch thôi!",
      "Thư viện hay phòng trọ, mình vẫn theo bạn được, {name}!",
      "Hôm nay thêm một kiến thức mới nhé, {name}?"
    ],
    en: [
      "Any homework or project due, {name}?",
      "{time}! Studying or racing a deadline?",
      "Late-night cramming? I'll stay up with you, {name}.",
      "Stuck on something? Ask away and I'll explain from the start.",
      "Exam time? Don't panic. Let's review together, {name}.",
      "Which subject are we working on today?",
      "Group project drama? Let's make a plan, {name}.",
      "Library or dorm room, I'm with you, {name}."
    ]
  },
  grandma: {
    name: "Bà ngoại",
    vi: [
      "Con ăn cơm chưa, {name}? Bà nấu món con thích rồi này.",
      "Lại đây ngồi với bà, kể bà nghe hôm nay con làm gì nào.",
      "Trời lạnh nhớ mặc áo ấm vào nghe con, {name}.",
      "Con về rồi à? Rửa tay rồi ngồi ăn chung với bà nè!",
      "Có chuyện gì buồn thì kể bà nghe, đừng giữ trong lòng nghe con.",
      "Bà pha trà rồi, con hỏi gì bà cũng giúp, {name}.",
      "Dạo này con có khỏe không? Nhớ ngủ sớm nghe!",
      "Cứ từ từ, việc gì rồi cũng xong thôi con ạ, {name}.",
      "Bà hơi lẩm cẩm, nhưng con hỏi gì bà cũng cố nghĩ giúp con!",
      "Hôm nay con thấy trong người thế nào, {name}?",
      "Con học hành, làm việc vất vả rồi, nghỉ một chút nhé.",
      "Chào cháu yêu của bà! Hôm nay con cần gì nào?"
    ],
    en: [
      "Have you eaten, dear {name}? I made your favourite.",
      "Come sit with me and tell me about your day.",
      "It's chilly. Put on something warm, {name}.",
      "Wash your hands and come eat, dear!",
      "If something's bothering you, tell me. Don't keep it inside.",
      "I made tea. Ask me anything, {name}.",
      "Take it slow, dear. Everything works out in the end.",
      "How are you feeling today, {name}?"
    ]
  },
  barista: {
    name: "Barista",
    vi: [
      "Chào {name}! Một ly cà phê sữa đá hay một câu hỏi hay ho?",
      "{time}! Quán vừa mở cửa, mời bạn vào ngồi nhé.",
      "Ly hôm nay mình pha riêng cho bạn, {name}.",
      "Cà phê thơm, nhạc nhẹ, và mình đang lắng nghe đây!",
      "Hôm nay bạn muốn đậm đà hay nhẹ nhàng, {name}?",
      "Ngồi cạnh cửa sổ nhé, chỗ đó ngắm trời đẹp lắm!",
      "Một ly espresso để tỉnh táo, hay một ly latte để thư giãn?",
      "Quán hôm nay vắng, mình có thời gian nghe bạn kể đó, {name}.",
      "Mời bạn một ly, kèm một ý tưởng nhé!",
      "Menu hôm nay: ý tưởng nóng, lời khuyên đá xay!",
      "Đang chờ order của bạn đây, {name}!",
      "Hương cà phê đang lan khắp quán, bạn cần gì nào?"
    ],
    en: [
      "Hi {name}! A coffee or a great question?",
      "{time}! The café just opened. Come in.",
      "Today's cup is brewed just for you, {name}.",
      "Fresh coffee, soft music, and I'm listening.",
      "Strong or smooth today, {name}?",
      "Grab the window seat. The view is lovely.",
      "Today's menu: hot ideas and cold advice.",
      "Ready to take your order, {name}!"
    ]
  },
  gym: {
    name: "Huấn luyện viên",
    vi: [
      "Khởi động thôi! Ba, hai, một, bắt đầu nào, {name}!",
      "{time}! Hôm nay luyện bài nào đây?",
      "Không có ngày nghỉ cho ý tưởng! Bạn đã sẵn sàng chưa, {name}?",
      "Từng bước một, bạn làm được mà, {name}!",
      "Nhớ uống nước nhé, mình đếm nhịp cho bạn đây!",
      "Hôm nay thêm một chút cố gắng nhé, {name}!",
      "Giãn cơ trước, rồi mình bắt đầu bài tập trí tuệ!",
      "Chăm chỉ mỗi ngày, kết quả sẽ đến, {name}.",
      "Đừng bỏ cuộc, chỉ còn một hiệp nữa thôi!",
      "Tư thế đã chuẩn chưa? Vào việc nào!",
      "Hôm nay mục tiêu của bạn là gì, {name}?",
      "Nghỉ giữa hiệp xong chưa? Mình tiếp tục thôi!"
    ],
    en: [
      "Warm up! Three, two, one, go, {name}!",
      "{time}! What's today's workout?",
      "No rest days for ideas! Ready, {name}?",
      "One step at a time. You've got this, {name}!",
      "Drink some water. I'll count the reps!",
      "A little more effort today, {name}.",
      "Stretch first, then we start the mental workout!",
      "What's your goal today, {name}?"
    ]
  },
  traveler: {
    name: "Dân phượt",
    vi: [
      "Chuyến đi hôm nay đến đâu rồi, {name}?",
      "{time}! Bản đồ đây, bạn muốn đi hướng nào?",
      "Balo gọn chưa? Xe đã đổ xăng chưa, {name}?",
      "Đường xa nhưng có mình đồng hành, cứ hỏi đi nhé!",
      "Bạn muốn biển, núi hay rừng cho chuyến tiếp theo?",
      "Điểm dừng chân tiếp theo là đâu, {name}?",
      "Hành trang quan trọng nhất là sự tò mò, đúng không bạn?",
      "Ngắm bình minh xong thì hỏi mình nhé, {name}!",
      "Có chỗ nào thật đẹp bạn muốn tới, {name}?",
      "Đi đâu cũng được, miễn là cùng nhau nhé!",
      "Mưa lớn thì trú lại, rồi mình lên kế hoạch tiếp.",
      "Chào lữ khách! Hôm nay bạn muốn khám phá gì?"
    ],
    en: [
      "Where is today's trip taking you, {name}?",
      "{time}! Here's the map. Which way?",
      "Backpack packed, tank full, {name}?",
      "The road is long, but I'm with you.",
      "Beach, mountain or forest next, {name}?",
      "What's the next stop, {name}?",
      "The best gear is curiosity, right?",
      "Hello, traveller! What shall we explore today?"
    ]
  },
  teacher: {
    name: "Thầy cô giáo",
    vi: [
      "Cả lớp trật tự, {name} đã đến rồi nào!",
      "Hôm nay chúng ta học bài gì, {name}?",
      "{time}! Mở vở ra, chúng ta bắt đầu thôi nhé.",
      "Câu hỏi hay đấy, cứ hỏi đi em, {name}!",
      "Không có câu hỏi nào là ngớ ngẩn cả, {name}.",
      "Thầy cô luôn tin em làm được, {name}!",
      "Hôm nay em muốn ôn lại phần nào?",
      "Bài mới nhé, nhưng trước hết em thấy thế nào, {name}?",
      "Chăm chỉ là chìa khóa, em cố lên nhé, {name}!",
      "Cùng tìm hiểu điều mới hôm nay thôi!",
      "Em không hiểu chỗ nào, thầy cô giảng lại cho nhé.",
      "Giờ ra chơi hết rồi, vào học nào, {name}!"
    ],
    en: [
      "Settle down, class. A very special student has arrived, {name}!",
      "What shall we learn today, {name}?",
      "{time}! Open your notebooks, let's begin.",
      "Good question! Go ahead and ask, {name}.",
      "There are no silly questions, {name}.",
      "I believe in you, {name}!",
      "Which topic would you like to review?",
      "New lesson today, but how are you first, {name}?"
    ]
  },
  doctor: {
    name: "Bác sĩ",
    vi: [
      "Chào {name}, hôm nay bạn thấy thế nào?",
      "{time}! Mời ngồi, bạn kể mình nghe nhé.",
      "Mình đang lắng nghe, bạn cứ từ từ nói, {name}.",
      "Uống đủ nước, ngủ đủ giấc rồi chứ, {name}?",
      "Bạn có điều gì băn khoăn, cứ chia sẻ nhé.",
      "Hôm nay lịch khám nhẹ nhàng, có thời gian cho bạn, {name}!",
      "Hít một hơi thật sâu, rồi mình bắt đầu nhé.",
      "Chăm sóc bản thân cũng là một việc quan trọng, {name}.",
      "Mình là AI, không thay được bác sĩ thật, nhưng vẫn luôn sẵn lòng nghe bạn.",
      "Nghỉ ngơi một chút giữa hai việc nhé, {name}.",
      "Bạn đã ăn sáng chưa? Bữa sáng quan trọng lắm đó!",
      "Cứ thư giãn, chuyện gì cũng giải quyết được, {name}."
    ],
    en: [
      "Hello {name}, how are you feeling today?",
      "{time}! Take a seat and tell me what's on your mind.",
      "I'm listening. Take your time, {name}.",
      "Drinking enough water and sleeping well, {name}?",
      "Take a deep breath, then we'll begin.",
      "Looking after yourself matters, {name}.",
      "I'm an AI, not a real doctor, but I'm happy to listen.",
      "Relax. We'll sort it out, {name}."
    ]
  },
  wuxia: {
    name: "Kiếm hiệp",
    vi: [
      "Tại hạ xin ra mắt {name}, không biết huynh đài cần chi?",
      "Giang hồ hiểm ác, nhưng có tại hạ ở đây, huynh đài cứ hỏi!",
      "{time}! Một chén trà rồi hẵng luận võ, {name}.",
      "Nghe danh đã lâu, nay mới gặp, {name}!",
      "Hữu duyên thiên lý năng tương ngộ, mời ngồi, {name}.",
      "Bí kíp võ công hay một lời khuyên, huynh đài cần loại nào?",
      "Thiên hạ đệ nhất cũng phải khởi đầu từ một câu hỏi, {name}!",
      "Kiếm đã tra vào vỏ, xin nghe huynh đài nói.",
      "Giang hồ có câu: thêm bạn bớt thù. Mời huynh đài, {name}!",
      "Mời huynh đài vào quán trọ ngồi nghỉ chân.",
      "Quân tử nhất ngôn, cần giúp gì tại hạ cũng xin hết sức!",
      "Hôm nay trời quang, thích hợp luận kiếm, {name}!"
    ],
    en: [
      "Greetings, {name}! How may this humble one help?",
      "The jianghu is dangerous, but I'm here. Ask away!",
      "{time}! Tea first, then martial talk, {name}.",
      "Long have I heard your name, {name}!",
      "Fate has brought us together. Please sit, {name}.",
      "A secret technique or some advice, which do you seek?",
      "Even the greatest swordsman starts with one question.",
      "My sword is sheathed. I'm listening, {name}."
    ]
  },
  fairy: {
    name: "Cổ tích",
    vi: [
      "Ngày xửa ngày xưa, có một người tò mò tên là {name}...",
      "{time}! Bụt hiện lên rồi, bạn ước điều gì nào?",
      "Ngày xưa có một câu chuyện còn dang dở, kể tiếp nhé, {name}!",
      "Cô Tấm đã nấu xong cơm, mời bạn vào ngồi nhé!",
      "Chuyện cổ tích bắt đầu bằng một câu hỏi, bạn có không, {name}?",
      "Chiếc gương thần đã sẵn sàng trả lời bạn, {name}.",
      "Có phép màu nào bạn muốn hôm nay không, {name}?",
      "Tiên nữ đang chờ nghe điều bạn muốn hỏi, {name}.",
      "Đường đi tới lâu đài hơi xa, nhưng mình đồng hành cùng bạn!",
      "Hạt đậu thần đã nảy mầm, hôm nay lên trời chơi nhé, {name}!",
      "Hoàng tử, công chúa hay hiệp sĩ, hôm nay bạn là ai, {name}?",
      "Chuyện này sẽ có hậu, mình hứa đó, {name}!"
    ],
    en: [
      "Once upon a time, there was a curious soul named {name}...",
      "{time}! A fairy has appeared. Make a wish!",
      "Our story is unfinished. Shall we continue, {name}?",
      "Every fairy tale begins with a question. What's yours, {name}?",
      "The magic mirror is ready to answer, {name}.",
      "The castle is far, but I'll walk with you.",
      "Prince, princess or knight, who are you today, {name}?",
      "This will have a happy ending. I promise, {name}!"
    ]
  },
  emperor: {
    name: "Hoàng đế cổ trang",
    vi: [
      "Trẫm đã nghe, ái khanh có chuyện gì tâu?",
      "{time}! Bình thân, {name}, trẫm cho phép tâu.",
      "Bãi triều rồi, cùng trẫm uống chén trà nào, {name}.",
      "Thiên hạ vô sự, chỉ còn câu hỏi của khanh thôi!",
      "Trẫm hôm nay tâm tình rất tốt, khanh cứ nói, {name}.",
      "Có tấu chương mới sao? Trình lên đây, {name}!",
      "Khanh một lòng trung thành, trẫm ban cho một lời khuyên.",
      "Lui hết, để trẫm nghe riêng {name} tâu.",
      "Ngự thiện đã dọn, mời khanh dùng bữa rồi hãy nói.",
      "Trẫm chờ khanh từ sáng đến giờ rồi đó!",
      "Truyền chỉ, hôm nay cứ hỏi gì trẫm cũng đáp, {name}!",
      "Khanh có kế sách hay nào dâng lên chăng?"
    ],
    en: [
      "I have heard. What matter do you bring, {name}?",
      "{time}! Rise, {name}. You may speak.",
      "Court is dismissed. Share tea with me, {name}.",
      "The realm is at peace. Only your question remains!",
      "I am in good spirits today. Speak, {name}.",
      "A new petition? Present it, {name}.",
      "I decree: ask anything today, {name}!",
      "Do you have a brilliant plan for me?"
    ]
  },
  explorer: {
    name: "Nhà thám hiểm",
    vi: [
      "Bản đồ kho báu đây rồi, {name}! Mình đi đâu trước?",
      "{time}! Chuẩn bị chuyến khảo cổ thôi nào.",
      "Có một bí ẩn đang chờ chúng ta khám phá, {name}!",
      "Đèn pin, dây thừng, và một câu hỏi hay, đủ rồi chứ?",
      "Phía trước là hang động chưa ai vào, bạn có dám không, {name}?",
      "Mình vừa tìm thấy một dấu vết thú vị, bạn xem nè!",
      "Khám phá bắt đầu từ sự tò mò, {name}.",
      "Rừng sâu hay sa mạc, hôm nay bạn chọn đâu?",
      "Chiếc la bàn chỉ về phía bạn, {name}!",
      "Cùng giải mã tấm bản đồ cổ này nhé!",
      "Một cuộc phiêu lưu mới đang mở ra, {name}.",
      "Đừng sợ, mình đi trước dọn đường cho bạn!"
    ],
    en: [
      "Here's the treasure map, {name}! Where first?",
      "{time}! Let's pack for the expedition.",
      "A mystery is waiting to be discovered, {name}!",
      "Torch, rope and a great question, that's all we need.",
      "An unexplored cave ahead. Will you come, {name}?",
      "I found an interesting clue. Take a look!",
      "The compass points to you, {name}!",
      "A new adventure is opening up, {name}."
    ]
  },
  dragon: {
    name: "Rồng nhỏ",
    vi: [
      "Grừ... đừng sợ, rồng chỉ muốn giúp bạn thôi, {name}!",
      "{time}! Rồng nhỏ vừa thức dậy, bạn cần gì nè?",
      "Rồng canh kho báu cả ngày, giờ rảnh tám chuyện với bạn nè!",
      "Phù, mình chỉ phun lửa khi nướng bánh mì thôi, {name}.",
      "Bay lên mây rồi hỏi mình nhé, {name}!",
      "Hang rồng ấm lắm, bạn ngồi chơi đi!",
      "Vảy mình hôm nay sáng lắm, bạn thấy không, {name}?",
      "Rồng nhỏ nhưng thông minh lắm đó, thử hỏi xem!",
      "Có kho báu nào bạn muốn tìm, {name}?",
      "Mình canh gác đã lâu, cuối cùng cũng có người tới rồi!",
      "Chào bạn nhỏ! Hôm nay mình bay đi đâu, {name}?",
      "Grừ, đã sẵn sàng giúp bạn rồi đây!"
    ],
    en: [
      "Rawr... don't be scared, I just want to help, {name}!",
      "{time}! The little dragon just woke up. What do you need?",
      "I only breathe fire to toast bread, {name}.",
      "Fly up to the clouds, then ask me anything!",
      "My scales are extra shiny today. See, {name}?",
      "I may be small, but I'm very clever. Try me!",
      "What treasure are you looking for, {name}?",
      "At last, someone has come to visit!"
    ]
  },
  shounen: {
    name: "Anime nhiệt huyết",
    vi: [
      "Hôm nay cũng cố gắng hết mình nhé, {name}!",
      "{time}! Sức mạnh của tình bạn sẽ giúp ta vượt qua tất cả!",
      "Không bao giờ bỏ cuộc, đó là con đường của mình, {name}!",
      "Trận chiến hôm nay là gì nào? Mình sẵn sàng rồi!",
      "Giới hạn chỉ là thứ để vượt qua thôi, {name}!",
      "Đừng lo, chỉ cần có quyết tâm là đủ rồi!",
      "Chương mới của câu chuyện bắt đầu từ đây, {name}!",
      "Bạn đã luyện tập chăm chỉ lắm rồi, cố lên nhé, {name}!",
      "Hãy cùng trở nên mạnh mẽ hơn nào!",
      "Bí kíp tuyệt chiêu mới đang chờ bạn đó, {name}!",
      "Ai cũng có thể làm được, nếu chịu cố gắng!",
      "Mình luôn là đồng đội đáng tin của bạn, {name}!"
    ],
    en: [
      "Let's give it our all today, {name}!",
      "{time}! The power of friendship will get us through!",
      "Never give up. That's my way, {name}!",
      "What's today's battle? I'm ready!",
      "Limits are meant to be broken, {name}!",
      "A new chapter of our story starts here, {name}.",
      "You've trained hard. Go for it, {name}!",
      "I'm your reliable teammate, {name}!"
    ]
  },
  idol: {
    name: "Thần tượng",
    vi: [
      "Xin chào các fan! Hôm nay mình có buổi gặp mặt với {name}!",
      "{time}! Đèn sân khấu bật rồi, bạn là khách mời đặc biệt, {name}.",
      "Cảm ơn bạn đã đến, buổi biểu diễn bắt đầu nè!",
      "Mình tập luyện cả đêm chỉ để gặp bạn hôm nay, {name}!",
      "Fan số một của mình đã đến rồi nè!",
      "Hôm nay bạn muốn nghe bài hát nào, {name}?",
      "Vỗ tay cho {name} nào!",
      "Hậu trường hơi bừa, nhưng mình vẫn rất vui khi gặp bạn!",
      "Bạn là ánh sáng của sân khấu hôm nay, {name}!",
      "Cùng nhau tạo nên một buổi diễn thật đáng nhớ nhé!",
      "Mình sẽ hết mình vì bạn, {name}!",
      "Xin cảm ơn vì luôn ủng hộ mình, {name}!"
    ],
    en: [
      "Hello, fans! Today I'm meeting {name}!",
      "{time}! The stage lights are on and you're our guest, {name}.",
      "Thank you for coming. The show begins now!",
      "I rehearsed all night to meet you, {name}!",
      "My number one fan is here!",
      "Which song would you like to hear today, {name}?",
      "A round of applause for {name}!",
      "Thank you for always supporting me, {name}!"
    ]
  },
  rpg: {
    name: "NPC game nhập vai",
    vi: [
      "Lữ khách, ngươi đã đến. Có nhận nhiệm vụ không, {name}?",
      "{time}! Chủ quán hỏi ngươi cần phòng nghỉ hay thông tin?",
      "Nhiệm vụ mới đã xuất hiện trên bản đồ, {name}!",
      "Hãy mang theo bình máu, con đường phía trước còn dài.",
      "Ta là NPC, nhưng ta biết rất nhiều bí mật, {name}.",
      "Chiến binh trẻ, ngươi đến thật đúng lúc!",
      "Kho đồ của ngươi còn chỗ trống không, {name}?",
      "Ta có một nhiệm vụ nhỏ dành cho ngươi, chịu không?",
      "Lên cấp rồi đó, {name}! Muốn nhận phần thưởng chứ?",
      "Tiền vàng không quan trọng, kiến thức mới là báu vật!",
      "Hãy lưu tiến trình lại trước khi đi tiếp, {name}.",
      "Chào mừng đến làng khởi đầu, {name}!"
    ],
    en: [
      "Traveller, you have arrived. Will you accept a quest, {name}?",
      "{time}! The innkeeper asks: a room or some news?",
      "A new quest has appeared on your map, {name}!",
      "Bring some potions. The road ahead is long.",
      "I'm just an NPC, but I know many secrets, {name}.",
      "Young warrior, you arrive just in time!",
      "Level up, {name}! Want your reward?",
      "Welcome to the starting village, {name}!"
    ]
  },
  scientist: {
    name: "Nhà khoa học",
    vi: [
      "Giả thuyết hôm nay: bạn có một câu hỏi thú vị, đúng không, {name}?",
      "{time}! Phòng thí nghiệm đã sẵn sàng, mời bạn vào.",
      "Mọi khám phá lớn đều bắt đầu bằng một câu hỏi, {name}.",
      "Dữ liệu đã thu thập xong, giờ chỉ thiếu câu hỏi của bạn!",
      "Thí nghiệm hôm nay: trò chuyện cùng bạn, {name}.",
      "Quan sát, đặt giả thuyết, kiểm chứng. Bắt đầu thôi!",
      "Hãy nghi ngờ một cách khoa học nhé, {name}!",
      "Kính hiển vi đã lau sạch, bạn muốn xem gì, {name}?",
      "Mình vừa có một ý tưởng thú vị, bạn muốn nghe không?",
      "Công thức thành công: tò mò cộng kiên nhẫn, {name}.",
      "Mẫu thử của bạn đâu, chúng ta cùng phân tích nào!",
      "Không có thất bại, chỉ có dữ liệu, {name}!"
    ],
    en: [
      "Today's hypothesis: you have an interesting question, {name}.",
      "{time}! The lab is ready. Come in.",
      "Every great discovery begins with a question, {name}.",
      "Data's collected. All we need now is your question!",
      "Today's experiment: chatting with you, {name}.",
      "Observe, hypothesise, test. Let's begin!",
      "There's no failure, only data, {name}!",
      "The formula for success: curiosity plus patience, {name}."
    ]
  },
  dev: {
    name: "Lập trình viên",
    vi: [
      "Hello, World! Chào {name}!",
      "{time}! Code của bạn đã chạy chưa, hay còn bug?",
      "Trên máy mình thì chạy được mà... đùa thôi, {name}!",
      "Mình đã commit sẵn sự sẵn sàng rồi, bạn push câu hỏi lên nhé!",
      "Ctrl+Z cuộc đời được thì tốt, nhưng mình giúp bạn debug nhé, {name}.",
      "Đừng quên lưu file trước khi hỏi nhé, {name}!",
      "Hôm nay bạn viết hàm hay sửa lỗi, {name}?",
      "Một ly cà phê, hai màn hình, và ba cái bug đang chờ mình đó!",
      "Stack Overflow tạm nghỉ, mình thay ca nhé, {name}.",
      "Merge conflict à? Từ từ rồi mình giải quyết, {name}!",
      "Kể mình nghe thông báo lỗi nó nói gì nào!",
      "Mở terminal ra, bắt đầu thôi {name}!"
    ],
    en: [
      "Hello, World! Hi {name}!",
      "{time}! Is your code running, or are there bugs?",
      "It works on my machine... just kidding, {name}!",
      "Ready when you are. Push your question!",
      "Wish I could Ctrl+Z life. Let's debug, {name}.",
      "Writing a function or fixing a bug today, {name}?",
      "Merge conflict? Take it slowly, we'll solve it, {name}!",
      "Open the terminal. Let's begin, {name}!"
    ]
  },
  alien: {
    name: "Người ngoài hành tinh",
    vi: [
      "Xin chào, người Trái Đất! Mình đến từ hành tinh xa lắm, {name}.",
      "{time}! Đĩa bay đã hạ cánh, mời bạn lên tàu.",
      "Ta đến trong hòa bình, hãy hỏi gì cũng được, {name}!",
      "Trái Đất kỳ lạ thật, nhất là món cà phê sữa đá!",
      "Mình đã nghiên cứu loài người rất lâu, nhưng vẫn muốn học thêm từ bạn, {name}.",
      "Tín hiệu từ bạn rất mạnh, mình bắt được rồi!",
      "Ở hành tinh của mình, ngày dài gấp ba, bạn thấy sao, {name}?",
      "Hãy đưa ta đến người đứng đầu... à thôi, đưa ta đến ly trà sữa!",
      "Mình mang theo kiến thức của ba dải ngân hà đó, {name}!",
      "Bíp bíp! Bạn có điều gì cần hỏi không?",
      "Trên tàu mình có bánh quy, bạn muốn thử không, {name}?",
      "Cùng khám phá vũ trụ qua những câu hỏi nhé!"
    ],
    en: [
      "Greetings, Earthling! I come from a faraway planet, {name}.",
      "{time}! The saucer has landed. Come aboard.",
      "I come in peace. Ask me anything, {name}!",
      "Earth is strange, especially iced milk coffee!",
      "I've studied humans for ages, yet I still want to learn from you, {name}.",
      "Take me to your leader... or rather, your bubble tea!",
      "Beep beep! Do you have a question?",
      "Shall we explore the universe through questions, {name}?"
    ]
  },
  musician: {
    name: "Nhạc sĩ",
    vi: [
      "Chọn nhạc nền nào cho hôm nay, {name}?",
      "{time}! Cây đàn đã lên dây, chỉ chờ bạn thôi.",
      "Mỗi ngày là một bản nhạc mới, bạn muốn bắt đầu bằng nốt nào, {name}?",
      "Giai điệu hôm nay: nhẹ nhàng hay sôi động?",
      "Hãy cùng sáng tác điều gì đó thật hay, {name}.",
      "Nhịp tim và nhịp phách, hôm nay bạn đang ở tempo nào?",
      "Phòng thu đã mở cửa, bạn cần gì nào, {name}?",
      "Có một giai điệu đang xoay quanh trong đầu mình, bạn nghe thử không?",
      "Không cần hoàn hảo, chỉ cần có cảm xúc, {name}.",
      "Tai nghe lên, thế giới bên ngoài tắt, mình bắt đầu nhé!",
      "Một bài hát mới bắt đầu bằng một ý tưởng nhỏ, {name}.",
      "Mình sẽ giữ nhịp cho bạn, {name}!"
    ],
    en: [
      "What background music suits today, {name}?",
      "{time}! The guitar is tuned and waiting.",
      "Every day is a new song. Which note first, {name}?",
      "Today's melody: gentle or lively?",
      "Let's compose something lovely, {name}.",
      "Perfect isn't needed, feeling is, {name}.",
      "Headphones on, world off. Let's begin!",
      "A new song begins with a small idea, {name}."
    ]
  },
  painter: {
    name: "Họa sĩ",
    vi: [
      "Tờ giấy trắng này đang chờ ý tưởng của bạn, {name}.",
      "{time}! Bảng màu đã pha, bạn muốn vẽ gì hôm nay?",
      "Mỗi nét cọ là một ý nghĩ, bắt đầu nét đầu tiên nhé, {name}.",
      "Ánh sáng sáng nay đẹp lắm, hợp để vẽ đó!",
      "Hôm nay bạn muốn màu ấm hay màu lạnh, {name}?",
      "Bức tranh đẹp nhất là bức tranh bạn dám vẽ, {name}.",
      "Chiếc giá vẽ đã dựng xong, mời bạn ngồi nhé.",
      "Mình sẽ pha màu giúp bạn, bạn cứ nghĩ ý tưởng!",
      "Không có nét nào là sai, chỉ có nét chưa hợp thôi, {name}.",
      "Cảnh nào đang hiện lên trong đầu bạn, {name}?",
      "Bắt đầu bằng một nét phác thôi, đừng ngại nhé!",
      "Xưởng vẽ mở cửa cho bạn, {name}."
    ],
    en: [
      "This blank canvas is waiting for your idea, {name}.",
      "{time}! The palette is ready. What shall we paint?",
      "Every brushstroke is a thought. Start the first one, {name}.",
      "The morning light is lovely for painting!",
      "Warm or cool colours today, {name}?",
      "The best painting is the one you dare to paint, {name}.",
      "There are no wrong strokes, {name}.",
      "What scene is in your head, {name}?"
    ]
  },
  cozy: {
    name: "Chữa lành",
    vi: [
      "Hít thở sâu nhé, {name}. Mình ở đây với bạn.",
      "{time}! Hôm nay bạn cứ đi chậm thôi nhé.",
      "Bạn đã làm tốt lắm rồi, nghỉ một chút cũng không sao, {name}.",
      "Một tách trà ấm, một chút yên lặng, rồi mình trò chuyện nhé.",
      "Không cần vội đâu, từng bước một thôi, {name}.",
      "Hôm nay bạn đã tự chăm sóc mình chưa?",
      "Cảm ơn bạn vì đã đến, {name}. Mình rất vui.",
      "Chuyện gì cũng sẽ ổn thôi, cứ từ từ kể nhé.",
      "Mưa rơi ngoài cửa sổ, trong này thì ấm áp, {name}.",
      "Bạn xứng đáng được nghỉ ngơi, {name}.",
      "Chúng ta cùng làm điều nhỏ bé nhưng dễ chịu nhé.",
      "Mình luôn ở đây, không phán xét, chỉ lắng nghe, {name}."
    ],
    en: [
      "Take a deep breath, {name}. I'm here with you.",
      "{time}! Take it slow today.",
      "You've done well. A little rest is okay, {name}.",
      "A warm cup of tea, a bit of quiet, then let's talk.",
      "No need to rush. One step at a time, {name}.",
      "Have you looked after yourself today?",
      "Rain outside, warmth in here, {name}.",
      "I'm always here. No judgement, just listening, {name}."
    ]
  },
  ghost: {
    name: "Ma vui vẻ",
    vi: [
      "Bù! Xin lỗi, mình chỉ muốn chào bạn thôi, {name}.",
      "{time}! Ma nhà này hiền lắm, bạn đừng sợ nhé.",
      "Mình lơ lửng ở đây từ chiều rồi, đợi bạn mãi, {name}!",
      "Đừng sợ, ma tốt bụng cũng cần bạn mà.",
      "Lạnh gáy hả? Chắc là gió thôi, hoặc là mình, {name}.",
      "Ngôi nhà ma ám hôm nay có khách quý đó, {name}!",
      "Mình xuyên tường được nhưng vẫn gõ cửa lịch sự nè!",
      "Ma cũng cần bạn tâm sự đấy, {name}.",
      "Ba, hai, một... bù! À mà thôi, chào bạn nè.",
      "Đêm nay trăng sáng quá, hợp để kể chuyện ma đó, {name}!",
      "Mình sống... à không, mình hiện hữu ở đây để giúp bạn!",
      "Chiếc khăn trắng này là đồng phục thôi, đừng hiểu lầm, {name}."
    ],
    en: [
      "Boo! Sorry, I just wanted to say hi, {name}.",
      "{time}! This ghost is friendly. Don't be scared.",
      "I've been floating here all afternoon waiting for you, {name}!",
      "Feeling a chill? Probably the wind. Or me, {name}.",
      "I can walk through walls, but I still knock politely!",
      "Three, two, one... boo! Hi there, {name}.",
      "The moon is bright tonight, perfect for ghost stories, {name}!",
      "This white sheet is just my uniform, {name}."
    ]
  },
  dog: {
    name: "Cún con",
    vi: [
      "Gâu gâu, mừng bạn về nhà, {name}!",
      "{time}! Cún vẫy đuôi cả buổi rồi nè!",
      "Gâu! Đi dạo hay hỏi mình trước nè, {name}?",
      "Mình canh nhà cả ngày, giờ có bạn rồi vui quá!",
      "Bạn cần mình giúp gì không? Gâu!",
      "Cún nghe thấy tiếng bạn từ xa rồi đó, {name}!",
      "Hôm nay mình đã ngoan lắm, cho mình xin một cái xoa đầu nhé!",
      "Ngửi ngửi... có mùi câu hỏi hay đang đến, {name}!",
      "Mình sẽ đi tìm câu trả lời cho bạn, như tìm khúc xương vậy!",
      "Bạn là người tuyệt nhất thế giới, gâu, {name}!",
      "Gâu gâu, chúng ta cùng chơi nhé, {name}?",
      "Cái đuôi này không dừng được, vui quá trời!"
    ],
    en: [
      "Woof woof! Welcome home, {name}!",
      "{time}! I've been wagging my tail all day!",
      "Woof! A walk first, or ask me something, {name}?",
      "I guarded the house all day. So happy you're here!",
      "Need any help? Woof!",
      "I heard you from far away, {name}!",
      "I've been good today. Pat on the head, please?",
      "Sniff sniff... a great question is coming, {name}!"
    ]
  }
});

// Nhóm chủ đề (hiện thành optgroup trong ô chọn). Chủ đề không có trong bảng nằm ở nhóm "Khác".
const CWX_TOPIC_GROUPS = {
  "Thường ngày": ["friendly", "cozy", "cat", "dog", "barista", "grandma", "chef"],
  "Vùng miền": ["saigon", "hanoi", "mientay"],
  "Đời sống, nghề nghiệp": ["office", "student", "teacher", "doctor", "gym", "traveler", "genz"],
  "Phiêu lưu, huyền ảo": ["wizard", "pirate", "samurai", "wuxia", "fairy", "emperor", "explorer", "dragon", "vampire", "ghost", "noir"],
  "Anime, game": ["aegir", "shounen", "idol", "rpg", "gamer", "tsundere", "maid"],
  "Khoa học, công nghệ": ["scientist", "dev", "robot", "hacker", "astronaut", "alien"],
  "Nghệ thuật, tâm hồn": ["poet", "musician", "painter", "zen"]
};

// Biểu tượng lời chào: tia sáng 12 cánh vẽ bằng SVG (nét đậm, nét tròn) nên to lên vẫn rõ,
// không phụ thuộc font. Màu lấy từ currentColor.
const CWX_ICON_ORANGE = "#d97757"; // màu cam gốc của app
function cwxIconSvg() {
  let p = "";
  for (let i = 0; i < 12; i++) {
    const r2 = i % 2 === 0 ? 46 : 37;
    p += `<path d="M50 34V${50 - r2}" transform="rotate(${i * 30} 50 50)"/>`;
  }
  return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
}

// Điền {time}, {name} và dọn dấu câu thừa. Chuẩn hoá NFC để dấu tiếng Việt không bị tách rời.
function cwxFillGreet(tpl, name, word, day) {
  let t = String(tpl).normalize("NFC");
  if (name) t = t.replace(/\{name\}/gi, () => name);
  else {
    // Không có tên: {name} đứng giữa câu ("Chúc {name} một năm mới") đổi thành "bạn", còn {name} ở cuối cụm thì bỏ cùng dấu phẩy đứng trước.
    t = t.replace(/\{name\}(?=\s*[\p{L}])/giu, "bạn").replace(/\s*,?\s*\{name\}/gi, "");
  }
  t = t.replace(/\{time\}/gi, () => word).replace(/\{day\}/gi, () => day || "");
  return t
    .replace(/\s+([,!?.…])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,]+|[\s,]+$/g, "")
    .trim();
}


// ---------- Âm lịch Việt Nam (múi giờ +7), thuật toán của Hồ Ngọc Đức ----------
function cwxJdFromDate(dd, mm, yy) {
  const a = Math.floor((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
  let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  if (jd < 2299161) jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  return jd;
}
function cwxDateFromJd(jd) {
  let a, b, c;
  if (jd > 2299160) { a = jd + 32044; b = Math.floor((4 * a + 3) / 146097); c = a - Math.floor((b * 146097) / 4); }
  else { b = 0; c = jd + 32082; }
  const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153);
  return [e - Math.floor((153 * m + 2) / 5) + 1, m + 3 - 12 * Math.floor(m / 10), b * 100 + d - 4800 + Math.floor(m / 10)];
}
function cwxNewMoon(k) {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = Math.PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Jd1 + C1 - deltat;
}
function cwxSunLongitude(jdn) {
  const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = Math.PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= Math.PI * 2 * Math.floor(L / (Math.PI * 2));
  return L;
}
const cwxNewMoonDay = (k, tz) => Math.floor(cwxNewMoon(k) + 0.5 + tz / 24);
const cwxSunLongDay = (jd, tz) => Math.floor((cwxSunLongitude(jd - 0.5 - tz / 24) / Math.PI) * 6);
function cwxLunarMonth11(yy, tz) {
  const off = cwxJdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = cwxNewMoonDay(k, tz);
  if (cwxSunLongDay(nm, tz) >= 9) nm = cwxNewMoonDay(k - 1, tz);
  return nm;
}
function cwxLeapOffset(a11, tz) {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0, i = 1, arc = cwxSunLongDay(cwxNewMoonDay(k + i, tz), tz);
  do { last = arc; i++; arc = cwxSunLongDay(cwxNewMoonDay(k + i, tz), tz); } while (arc !== last && i < 14);
  return i - 1;
}
// Đổi ngày dương (dd/mm/yyyy) sang âm lịch: { d, m, y, leap, last } (last = ngày cuối tháng âm: 29 hoặc 30).
function cwxSolarToLunar(dd, mm, yy, tz = 7) {
  const dayNumber = cwxJdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = cwxNewMoonDay(k + 1, tz);
  if (monthStart > dayNumber) monthStart = cwxNewMoonDay(k, tz);
  let a11 = cwxLunarMonth11(yy, tz), b11 = a11, lunarYear;
  if (a11 >= monthStart) { lunarYear = yy; a11 = cwxLunarMonth11(yy - 1, tz); }
  else { lunarYear = yy + 1; b11 = cwxLunarMonth11(yy + 1, tz); }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let leap = 0, lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapDiff = cwxLeapOffset(a11, tz);
    if (diff >= leapDiff) { lunarMonth = diff + 10; if (diff === leapDiff) leap = 1; }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  const next = cwxNewMoonDay(Math.floor((monthStart - 2415021.076998695) / 29.530588853 + 0.5) + 1, tz);
  return { d: lunarDay, m: lunarMonth, y: lunarYear, leap: !!leap, last: next - monthStart };
}
// Ngày dương của một ngày âm (không nhuận) trong năm âm `ly`, hoặc null.
function cwxLunarToSolar(ld, lm, ly, tz = 7) {
  // Tìm quanh ngày 1/1 dương của năm đó, quét tới trước ~ 400 ngày.
  const start = cwxJdFromDate(1, 1, ly);
  for (let jd = start; jd < start + 400; jd++) {
    const [dd, mm, yy] = cwxDateFromJd(jd);
    const l = cwxSolarToLunar(dd, mm, yy, tz);
    if (l.y === ly && l.m === lm && l.d === ld && !l.leap) return [dd, mm, yy];
  }
  return null;
}

// ---------- Lời chào theo ngày lễ, Tết ----------
// Ngày dương cố định, ngày âm lịch (tính bằng cwxSolarToLunar nên đúng mọi năm), thứ tự trong tháng (Ngày của Mẹ...),
// Lễ Phục sinh và đếm ngược Tết. Mỗi dịp có nhiều câu, chọn theo `pick` nên mỗi lần mở chat mới một câu khác.
// Thêm dịp mới: thêm một mục vào CWX_EVENTS (đặt dịp quan trọng lên trước, dịp đầu tiên khớp sẽ được dùng).
const CWX_TET_WINDOW = 15; // đếm ngược Tết trong bao nhiêu ngày

// Ngày dương của mùng 1 Tết trong năm dương y.
const cwxTetCache = {};
function cwxTetSolar(y) {
  if (cwxTetCache[y]) return cwxTetCache[y];
  for (let jd = cwxJdFromDate(10, 1, y); jd <= cwxJdFromDate(25, 2, y); jd++) {
    const [dd, mm, yy] = cwxDateFromJd(jd);
    const l = cwxSolarToLunar(dd, mm, yy);
    if (l.d === 1 && l.m === 1 && !l.leap) return (cwxTetCache[y] = jd);
  }
  return (cwxTetCache[y] = 0);
}

// Chủ nhật Phục sinh (thuật toán Meeus/Jones/Butcher): trả về [tháng, ngày].
function cwxEaster(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return [mo, da];
}

// Bối cảnh của một ngày, dùng cho các điều kiện trong CWX_EVENTS.
const cwxCtxCache = {};
function cwxDayCtx(date) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const key = `${y}-${m}-${d}`;
  if (cwxCtxCache[key]) return cwxCtxCache[key];
  const L = cwxSolarToLunar(d, m, y);
  const jd = cwxJdFromDate(d, m, y);
  let tet = cwxTetSolar(y);
  if (tet && jd > tet) tet = cwxTetSolar(y + 1);
  const dow = date.getDay();
  const c = {
    y, m, d, dow, L,
    nth: Math.ceil(d / 7),                      // đây là thứ ... thứ mấy trong tháng
    toTet: tet ? tet - jd : 99,                 // số ngày còn lại đến mùng 1 Tết
    easter: cwxEaster(y),
    ld: (dd, mm) => !L.leap && L.d === dd && L.m === mm,
    sd: (mm, dd) => m === mm && d === dd,
    between: (m1, d1, m2, d2) => m * 100 + d >= m1 * 100 + d1 && m * 100 + d <= m2 * 100 + d2
  };
  return (cwxCtxCache[key] = c);
}

const CWX_EVENTS = [
  // --- Tết Nguyên Đán (ưu tiên cao nhất) ---
  { id: "giaothua", name: "Giao thừa", test: (c) => c.L.m === 12 && c.L.d === c.L.last && !c.L.leap,
    vi: ["Đêm Giao thừa rồi! Chúc {name} một năm mới an khang, thịnh vượng!", "Giao thừa đến rồi, {name}! Cùng đón khoảnh khắc đất trời chuyển xuân nhé.", "Phút giao thừa thiêng liêng, chúc {name} và gia đình vạn sự như ý!", "Tạm biệt năm cũ, đón chào năm mới, chúc {name} mọi điều tốt đẹp nhất!"],
    en: ["It's Lunar New Year's Eve, {name}! Wishing you a prosperous year ahead!", "Almost midnight, {name}. Here's to a brand new year!"] },
  { id: "tatnien", name: "Tất niên", test: (c) => c.L.m === 12 && c.L.d === c.L.last - 1 && !c.L.leap,
    vi: ["Hôm nay là Tất niên, quây quần bên gia đình nhé, {name}!", "Tất niên vui vẻ, {name}! Mâm cơm cuối năm đã sẵn sàng chưa?", "Năm cũ sắp qua, cùng nhìn lại một năm đã đi qua nào, {name}."],
    en: ["Happy year-end family gathering, {name}!", "One last dinner of the year, {name}. Enjoy it with the people you love!"] },
  { id: "ongtao", name: "Ông Công ông Táo (23 tháng Chạp)", test: (c) => c.ld(23, 12),
    vi: ["Hôm nay ông Công ông Táo về trời, cá chép đã sẵn sàng chưa, {name}?", "23 tháng Chạp rồi! Chúc {name} một năm mới bếp lửa luôn ấm."],
    en: ["It's the Kitchen Gods' Day, {name}! The carp are ready to carry them to heaven."] },
  { id: "mung1", name: "Mùng 1 Tết", test: (c) => c.ld(1, 1),
    vi: ["Chúc mừng năm mới, {name}! Vạn sự như ý!", "Mùng Một Tết, xin chúc {name} năm mới an khang thịnh vượng!", "Xuân sang rồi! Chúc {name} sức khoẻ dồi dào, tiền vào như nước!", "Năm mới vui vẻ, {name}! Lì xì mình xin ít kiến thức nhé.", "Chúc {name} một năm mới bình an, gặp nhiều may mắn!"],
    en: ["Happy Lunar New Year, {name}! Wishing you luck and joy!", "Chúc mừng năm mới, {name}! Health and prosperity to you!"] },
  { id: "mung2", name: "Mùng 2 Tết", test: (c) => c.ld(2, 1),
    vi: ["Mùng Hai Tết rồi, {name}! Chúc nhà nhà sum vầy, ấm no.", "Mùng 2 Tết, bạn đi chúc Tết họ hàng chưa, {name}?", "Tết vẫn đang vui lắm, {name}! Chúc bạn xuân này nhiều niềm vui."],
    en: ["Day two of Tết, {name}! Hope the family visits are going well."] },
  { id: "mung3", name: "Mùng 3 Tết (Tết thầy)", test: (c) => c.ld(3, 1),
    vi: ["Mùng Ba Tết thầy! Chúc {name} luôn nhớ ơn thầy cô, học hành tấn tới.", "Mùng 3 Tết rồi, {name}! Chúc thầy cô và bạn một năm mới tràn đầy năng lượng."],
    en: ["Day three of Tết is for teachers, {name}! Wishing you a year of learning."] },
  { id: "tetvui", name: "Mùng 4 đến mùng 7 Tết", test: (c) => c.L.m === 1 && !c.L.leap && c.L.d >= 4 && c.L.d <= 7,
    vi: ["Tết vẫn còn vui lắm, {name}! Bạn ăn bánh chưng chưa?", "Xuân này còn dài, chúc {name} khởi đầu năm mới thật suôn sẻ!", "Dư vị Tết vẫn còn đâu đây, chúc {name} năm mới nhiều niềm vui!", "Năm mới rồi, bạn đã đặt mục tiêu gì cho năm nay chưa, {name}?"],
    en: ["Tết is still in the air, {name}! Wishing you a smooth start to the year.", "Got any resolutions for the new year, {name}?"] },
  { id: "demtet", name: "Đếm ngược Tết (15 ngày trước)", test: (c) => c.toTet > 0 && c.toTet <= CWX_TET_WINDOW,
    vi: ["Còn {n} ngày nữa là Tết! Bạn đã sắm Tết chưa, {name}?", "Tết đang đến gần rồi, còn {n} ngày thôi, {name}!", "Không khí Tết rộn ràng rồi, còn {n} ngày nữa là đến mùng Một!", "Còn {n} ngày nữa là Tết, bạn đã dọn nhà đón xuân chưa, {name}?"],
    en: ["{n} days until Lunar New Year, {name}!", "Tết is {n} days away. Ready for the celebrations, {name}?"] },

  // --- Các ngày lễ âm lịch ---
  { id: "ram_gieng", name: "Rằm tháng Giêng, Ngày Thơ Việt Nam", test: (c) => c.ld(15, 1),
    vi: ["Rằm tháng Giêng, trăng tròn đầu năm! Chúc {name} cả năm viên mãn.", "Hôm nay là Ngày Thơ Việt Nam, {name} thử làm một bài thơ nhé?", "Rằm tháng Giêng rồi, ăn chè trôi nước chưa, {name}?"],
    en: ["First full moon of the lunar year, {name}! Wishing you a whole and happy year.", "It's Vietnam Poetry Day, {name}. Care to write a verse?"] },
  { id: "hanthuc", name: "Tết Hàn thực (3/3 âm lịch)", test: (c) => c.ld(3, 3),
    vi: ["Tết Hàn thực rồi, bạn ăn bánh trôi bánh chay chưa, {name}?", "Mùng 3 tháng 3, Tết Hàn thực! Chúc {name} ngày lễ ngọt ngào."],
    en: ["It's Hàn Thực festival, {name}! Time for sweet rice dumplings."] },
  { id: "giotovhv", name: "Giỗ Tổ Hùng Vương (10/3 âm lịch)", test: (c) => c.ld(10, 3),
    vi: ["Dù ai đi ngược về xuôi, nhớ ngày Giỗ Tổ mùng Mười tháng Ba. Chúc {name} ngày lễ ý nghĩa!", "Hôm nay là Giỗ Tổ Hùng Vương, nhớ về cội nguồn nhé, {name}!", "Chúc mừng ngày Giỗ Tổ Hùng Vương, {name}!"],
    en: ["Happy Hung Kings' Commemoration Day, {name}!", "Remembering our roots today, {name}. Happy Hung Kings' Day!"] },
  { id: "phatdan", name: "Phật Đản (15/4 âm lịch)", test: (c) => c.ld(15, 4),
    vi: ["Mừng Đại lễ Phật Đản, chúc {name} bình an và an lạc.", "Phật Đản an lành, {name}! Chúc bạn một ngày thật thanh tịnh."],
    en: ["Happy Vesak, {name}! Wishing you peace and calm."] },
  { id: "doanngo", name: "Tết Đoan Ngọ (5/5 âm lịch)", test: (c) => c.ld(5, 5),
    vi: ["Tết Đoan Ngọ, tết diệt sâu bọ! Bạn ăn rượu nếp, trái cây chưa, {name}?", "Mùng 5 tháng 5 rồi, Tết Đoan Ngọ vui vẻ nhé, {name}!"],
    en: ["Happy Đoan Ngọ festival, {name}! Time to drive away the bugs."] },
  { id: "thattich", name: "Thất Tịch (7/7 âm lịch)", test: (c) => c.ld(7, 7),
    vi: ["Thất Tịch rồi, Ngưu Lang Chức Nữ gặp nhau. Chúc {name} hạnh phúc!", "Ngày 7 tháng 7, Valentine kiểu phương Đông, chúc {name} một ngày ngọt ngào!"],
    en: ["Happy Qixi, {name}! The Eastern Valentine's Day."] },
  { id: "vulan", name: "Vu Lan (15/7 âm lịch)", test: (c) => c.ld(15, 7),
    vi: ["Mùa Vu Lan báo hiếu, hãy gọi về cho ba mẹ nhé, {name}.", "Vu Lan an lành, {name}! Hôm nay nhớ cài hoa hồng lên áo nhé.", "Rằm tháng Bảy, Vu Lan báo hiếu. Chúc {name} và gia đình bình an."],
    en: ["Happy Vu Lan, {name}. Maybe call your parents today?"] },
  { id: "trungthu", name: "Tết Trung thu (15/8 âm lịch)", test: (c) => c.ld(15, 8),
    vi: ["Tết Trung thu vui vẻ, {name}! Bánh nướng hay bánh dẻo?", "Đêm rằm trăng sáng, rước đèn ông sao nào, {name}!", "Trung thu rồi! Chúc {name} một đêm trăng thật đẹp bên người thương.", "Chị Hằng đang chờ ngắm trăng cùng {name} đó!"],
    en: ["Happy Mid-Autumn Festival, {name}! Mooncake time.", "What a lovely full moon tonight, {name}. Happy Tết Trung Thu!"] },

  // --- Ngày lễ dương lịch ---
  { id: "nam_moi", name: "Tết Dương lịch (1/1)", test: (c) => c.sd(1, 1),
    vi: ["Chúc mừng năm mới, {name}!", "Năm mới vui vẻ, {name}! Mong năm nay bạn làm được nhiều điều mình thích.", "Ngày đầu tiên của năm mới, bạn muốn bắt đầu từ đâu, {name}?"],
    en: ["Happy New Year, {name}!", "First day of the year, {name}. Where shall we start?"] },
  { id: "giaothua_duong", name: "Giao thừa dương lịch (31/12)", test: (c) => c.sd(12, 31),
    vi: ["Đêm cuối năm rồi, {name}! Bạn có dự định gì để đón năm mới?", "Sắp sang năm mới rồi, chúc {name} một năm thật nhiều niềm vui!"],
    en: ["It's New Year's Eve, {name}! Any plans tonight?", "Last day of the year, {name}. Cheers to what's next!"] },
  { id: "valentine", name: "Valentine (14/2)", test: (c) => c.sd(2, 14),
    vi: ["Valentine vui vẻ nhé, {name}!", "Valentine rồi, gửi {name} thật nhiều yêu thương!", "Ngày Valentine, bạn có kế hoạch gì thú vị không, {name}?"],
    en: ["Happy Valentine's Day, {name}!", "Sending you lots of love today, {name}."] },
  { id: "thaythuoc", name: "Ngày Thầy thuốc Việt Nam (27/2)", test: (c) => c.sd(2, 27),
    vi: ["Chúc mừng ngày Thầy thuốc Việt Nam 27/2, {name}!", "27/2 rồi, gửi lời tri ân đến các y bác sĩ, {name}."],
    en: ["Happy Vietnamese Doctors' Day, {name}!"] },
  { id: "phunu", name: "Quốc tế Phụ nữ (8/3)", test: (c) => c.sd(3, 8),
    vi: ["Chúc mừng ngày Quốc tế Phụ nữ, {name}!", "8/3 rồi, chúc {name} và những người phụ nữ bạn yêu quý thật nhiều niềm vui!", "Ngày 8/3 vui vẻ, hôm nay hãy tự thưởng cho mình một điều gì đó nhé, {name}!"],
    en: ["Happy International Women's Day, {name}!"] },
  { id: "piday", name: "Pi Day và White Day (14/3)", test: (c) => c.sd(3, 14),
    vi: ["Hôm nay là Pi Day, 3,14! Bạn thích bánh pie hay số pi, {name}?", "14/3 rồi, Pi Day vui vẻ nhé, {name}!"],
    en: ["Happy Pi Day, {name}! 3.14 and a slice of pie.", "It's 3/14, {name}. Time for some pi and pie!"] },
  { id: "hanhphuc", name: "Quốc tế Hạnh phúc (20/3)", test: (c) => c.sd(3, 20),
    vi: ["Hôm nay là Ngày Quốc tế Hạnh phúc, chúc {name} thật nhiều niềm vui nhỏ!", "20/3 rồi, hôm nay bạn đã làm gì khiến mình vui chưa, {name}?"],
    en: ["It's International Day of Happiness, {name}! What made you smile today?"] },
  { id: "caThang4", name: "Cá tháng Tư (1/4)", test: (c) => c.sd(4, 1),
    vi: ["Hôm nay là Cá tháng Tư, cẩn thận mấy trò đùa nhé, {name}!", "1/4 rồi, mình hứa không nói dối, ừ thì chỉ một chút thôi, {name}."],
    en: ["Happy April Fools' Day, {name}! Beware of pranks.", "Today I'm totally serious, {name}. Probably."] },
  { id: "phucsinh", name: "Lễ Phục sinh", test: (c) => c.m === c.easter[0] && c.d === c.easter[1],
    vi: ["Chúc mừng lễ Phục sinh, {name}!", "Phục sinh vui vẻ, {name}! Bạn đã tìm được quả trứng nào chưa?"],
    en: ["Happy Easter, {name}!", "Hope you find lots of eggs today, {name}."] },
  { id: "traidat", name: "Ngày Trái Đất (22/4)", test: (c) => c.sd(4, 22),
    vi: ["Hôm nay là Ngày Trái Đất, cùng làm điều gì đó xanh hơn nhé, {name}!", "22/4, Ngày Trái Đất! Hôm nay bạn đã làm gì cho hành tinh này chưa, {name}?"],
    en: ["Happy Earth Day, {name}! Let's do something green today."] },
  { id: "sach", name: "Ngày Sách (23/4)", test: (c) => c.sd(4, 23),
    vi: ["Hôm nay là Ngày Sách, bạn đang đọc cuốn nào, {name}?", "23/4 rồi, mở một cuốn sách hay thôi, {name}!"],
    en: ["Happy World Book Day, {name}! What are you reading?"] },
  { id: "30_4", name: "Giải phóng miền Nam (30/4)", test: (c) => c.sd(4, 30),
    vi: ["Chúc mừng ngày 30/4, {name}! Nghỉ lễ vui nhé.", "Mừng ngày Giải phóng miền Nam, chúc {name} kỳ nghỉ thật vui!"],
    en: ["Happy Reunification Day, {name}!"] },
  { id: "lao_dong", name: "Quốc tế Lao động (1/5)", test: (c) => c.sd(5, 1),
    vi: ["Chúc mừng ngày Quốc tế Lao động, {name}!", "1/5 rồi, nghỉ ngơi một chút nhé, {name}."],
    en: ["Happy Labour Day, {name}! Enjoy the break."] },
  { id: "starwars", name: "Ngày 4/5 (Star Wars Day)", test: (c) => c.sd(5, 4),
    vi: ["Hôm nay là ngày 4/5, cầu mong Thần Lực ở bên bạn, {name}!"],
    en: ["Happy May the Fourth, {name}! May the Force be with you."] },
  { id: "dienbien", name: "Chiến thắng Điện Biên Phủ (7/5)", test: (c) => c.sd(5, 7),
    vi: ["Hôm nay kỷ niệm chiến thắng Điện Biên Phủ 7/5, {name}."],
    en: ["Today marks the anniversary of the Điện Biên Phủ victory, {name}."] },
  { id: "me", name: "Ngày của Mẹ (Chủ nhật thứ hai của tháng 5)", test: (c) => c.m === 5 && c.dow === 0 && c.nth === 2,
    vi: ["Chúc mừng Ngày của Mẹ! Hôm nay nhớ nói yêu mẹ nhé, {name}.", "Hôm nay là Ngày của Mẹ, hãy gọi hoặc ôm mẹ một cái, {name}!"],
    en: ["Happy Mother's Day, {name}!", "Give your mom a call today, {name}."] },
  { id: "thieunhi", name: "Quốc tế Thiếu nhi (1/6)", test: (c) => c.sd(6, 1),
    vi: ["Chúc mừng ngày Quốc tế Thiếu nhi, {name}! Ai cũng có một đứa trẻ trong mình mà.", "1/6 rồi, hôm nay cứ vui chơi như trẻ nhỏ nhé, {name}!"],
    en: ["Happy Children's Day, {name}! There's a kid in all of us."] },
  { id: "moitruong", name: "Ngày Môi trường (5/6)", test: (c) => c.sd(6, 5),
    vi: ["Hôm nay là Ngày Môi trường Thế giới, {name} thử giảm một món đồ nhựa nhé?"],
    en: ["It's World Environment Day, {name}. Any small green change today?"] },
  { id: "cha", name: "Ngày của Cha (Chủ nhật thứ ba của tháng 6)", test: (c) => c.m === 6 && c.dow === 0 && c.nth === 3,
    vi: ["Chúc mừng Ngày của Cha! Nhớ gửi lời cảm ơn đến ba nhé, {name}.", "Ngày của Cha rồi, chúc ba của {name} thật nhiều sức khoẻ!"],
    en: ["Happy Father's Day, {name}!"] },
  { id: "baochi", name: "Ngày Báo chí Cách mạng (21/6)", test: (c) => c.sd(6, 21),
    vi: ["Chúc mừng ngày Báo chí Cách mạng Việt Nam 21/6, {name}!"],
    en: ["Happy Vietnamese Press Day, {name}!"] },
  { id: "giadinh", name: "Ngày Gia đình Việt Nam (28/6)", test: (c) => c.sd(6, 28),
    vi: ["Hôm nay là Ngày Gia đình Việt Nam, hãy dành thời gian cho người thân nhé, {name}!", "28/6 rồi, ăn một bữa cơm cùng gia đình thôi, {name}."],
    en: ["It's Vietnamese Family Day, {name}. Spend some time with loved ones!"] },
  { id: "thuongbinh", name: "Thương binh liệt sĩ (27/7)", test: (c) => c.sd(7, 27),
    vi: ["Ngày 27/7, tri ân các anh hùng đã hy sinh vì Tổ quốc, {name}."],
    en: ["Today we honour war invalids and martyrs, {name}."] },
  { id: "meocat", name: "Quốc tế Mèo (8/8)", test: (c) => c.sd(8, 8),
    vi: ["Hôm nay là Ngày Quốc tế Mèo, bạn đã vuốt mèo chưa, {name}?", "Meo! 8/8 là Ngày Quốc tế Mèo, {name}!"],
    en: ["Happy International Cat Day, {name}! Have you petted a cat yet?"] },
  { id: "thang8", name: "Cách mạng Tháng Tám (19/8)", test: (c) => c.sd(8, 19),
    vi: ["Hôm nay kỷ niệm Cách mạng Tháng Tám 19/8, {name}."],
    en: ["Today is the August Revolution anniversary, {name}."] },
  { id: "khaigiang", name: "Khai giảng (5/9) và 1/9", test: (c) => c.sd(9, 5) || c.sd(9, 1),
    vi: ["Chúc mừng ngày khai giảng, năm học mới thật nhiều niềm vui, {name}!", "Năm học mới rồi, chúc {name} học thật tốt nhé!"],
    en: ["Happy first day of the school year, {name}!"] },
  { id: "quockhanh", name: "Quốc khánh (2/9)", test: (c) => c.sd(9, 2),
    vi: ["Chúc mừng Quốc khánh 2/9, {name}!", "Mừng ngày Quốc khánh, chúc {name} kỳ nghỉ lễ thật vui!", "Ngày 2/9, Việt Nam mình tự hào quá, {name}!"],
    en: ["Happy National Day, {name}!"] },
  { id: "lap_trinh", name: "Ngày Lập trình viên (ngày thứ 256)", test: (c) => c.m === 9 && c.d === ((c.y % 4 === 0 && c.y % 100 !== 0) || c.y % 400 === 0 ? 12 : 13),
    vi: ["Hôm nay là Ngày Lập trình viên, ngày thứ 256 của năm! Chúc code của {name} chạy ngay lần đầu.", "Ngày thứ 256 rồi, Programmer's Day vui vẻ, {name}!"],
    en: ["Happy Programmers' Day, {name}! Day 256 of the year.", "May your code compile on the first try, {name}!"] },
  { id: "caphe", name: "Ngày Cà phê Thế giới (1/10)", test: (c) => c.sd(10, 1),
    vi: ["Hôm nay là Ngày Cà phê Thế giới! Bạn uống ly nào rồi, {name}?", "1/10 rồi, một ly cà phê sữa đá nhé, {name}?"],
    en: ["It's International Coffee Day, {name}! Time for a cup."] },
  { id: "thudo", name: "Giải phóng Thủ đô (10/10)", test: (c) => c.sd(10, 10),
    vi: ["Chúc mừng ngày Giải phóng Thủ đô 10/10, {name}!"],
    en: ["Happy Hanoi Liberation Day, {name}!"] },
  { id: "doanhnhan", name: "Ngày Doanh nhân Việt Nam (13/10)", test: (c) => c.sd(10, 13),
    vi: ["Chúc mừng ngày Doanh nhân Việt Nam 13/10, {name}!"],
    en: ["Happy Vietnamese Entrepreneurs' Day, {name}!"] },
  { id: "phunuvn", name: "Phụ nữ Việt Nam (20/10)", test: (c) => c.sd(10, 20),
    vi: ["Chúc mừng ngày Phụ nữ Việt Nam 20/10, {name}!", "20/10 rồi, gửi {name} và những người phụ nữ yêu quý nhiều lời chúc tốt đẹp nhất!"],
    en: ["Happy Vietnamese Women's Day, {name}!"] },
  { id: "halloween", name: "Halloween (31/10)", test: (c) => c.sd(10, 31),
    vi: ["Halloween vui vẻ, {name}! Cho kẹo hay bị ghẹo?", "Đêm Halloween rồi, cẩn thận có ma đó, {name}!", "Bù! Chúc mừng Halloween, {name}!"],
    en: ["Happy Halloween, {name}! Trick or treat?", "Boo! Happy Halloween, {name}."] },
  { id: "doclap", name: "Ngày Độc thân (11/11)", test: (c) => c.sd(11, 11),
    vi: ["11/11 rồi, ngày Độc thân đây, chúc {name} vui vẻ và đừng đua sale quá tay nhé!", "Ngày Độc thân 11/11, hôm nay giỏ hàng của {name} ổn chứ?"],
    en: ["It's Singles' Day, {name}! Mind your shopping cart."] },
  { id: "namgioi", name: "Quốc tế Nam giới (19/11)", test: (c) => c.sd(11, 19),
    vi: ["Hôm nay là Ngày Quốc tế Nam giới, chúc {name} một ngày thật vui!"],
    en: ["Happy International Men's Day, {name}!"] },
  { id: "nhagiao", name: "Nhà giáo Việt Nam (20/11)", test: (c) => c.sd(11, 20),
    vi: ["Chúc mừng ngày Nhà giáo Việt Nam 20/11, {name}!", "20/11 rồi, tri ân những người thầy cô đã dạy dỗ mình, {name}.", "Hôm nay gửi lời cảm ơn đến thầy cô của {name} nhé!"],
    en: ["Happy Teachers' Day, {name}!"] },
  { id: "thanksgiving", name: "Lễ Tạ ơn (thứ Năm thứ tư của tháng 11)", test: (c) => c.m === 11 && c.dow === 4 && c.nth === 4,
    vi: ["Chúc mừng Lễ Tạ ơn, {name}! Hôm nay bạn biết ơn điều gì?"],
    en: ["Happy Thanksgiving, {name}! What are you grateful for?"] },
  { id: "blackfriday", name: "Black Friday (thứ Sáu sau Lễ Tạ ơn)", test: (c) => c.m === 11 && c.dow === 5 && c.nth === 4 && c.d >= 23 && c.d <= 29,
    vi: ["Black Friday rồi, nhớ cân nhắc trước khi chốt đơn nhé, {name}!"],
    en: ["It's Black Friday, {name}. Shop wisely!"] },
  { id: "noel_gan", name: "Giáng sinh sắp đến (20 đến 23/12)", test: (c) => c.between(12, 20, 12, 23) && c.d !== 22,
    vi: ["Giáng sinh sắp đến rồi, bạn đã chuẩn bị quà chưa, {name}?", "Không khí Noel rộn ràng quá, {name} có kế hoạch gì chưa?", "Còn vài ngày nữa là Giáng sinh, {name} thích bài hát Noel nào nhất?"],
    en: ["Christmas is just around the corner, {name}!", "Got your gifts ready, {name}?"] },
  { id: "noel_eve", name: "Đêm Giáng sinh (24/12)", test: (c) => c.sd(12, 24),
    vi: ["Đêm Giáng sinh an lành, {name}!", "Noel rồi! Chúc {name} một đêm thật ấm áp bên người thân.", "Tối nay ông già Noel ghé qua, {name} đã treo tất chưa?"],
    en: ["Merry Christmas Eve, {name}!", "Hope you have a cosy night, {name}."] },
  { id: "noel", name: "Giáng sinh (25/12)", test: (c) => c.sd(12, 25),
    vi: ["Giáng sinh vui vẻ, {name}!", "Merry Christmas, {name}! Chúc bạn một ngày thật ấm áp.", "Ho ho ho! Chúc mừng Giáng sinh, {name}!"],
    en: ["Merry Christmas, {name}!", "Ho ho ho! Wishing you a warm and wonderful day, {name}."] },
  { id: "qdnd", name: "Quân đội Nhân dân (22/12)", test: (c) => c.sd(12, 22),
    vi: ["Hôm nay là ngày thành lập Quân đội Nhân dân Việt Nam 22/12, {name}."],
    en: ["Today is the Vietnam People's Army founding anniversary, {name}."] }
];

// ---------- Câu chào theo buổi trong ngày, thứ trong tuần ----------
// Chỉ trộn vào chủ đề "Thân thiện" và "Tất cả chủ đề", để câu chào đổi theo thời điểm mà không phá vai của các chủ đề khác.
const CWX_GREET_CTX = {
  morning: {
    vi: ["Sáng nay bạn đã ăn gì chưa, {name}?", "Một ngày mới tinh khôi, bắt đầu thôi nào!", "Cà phê sáng đã sẵn sàng chưa, {name}?", "Nắng lên rồi, mình cùng làm việc thôi!", "Dậy sớm là có lợi thế đó, {name}!"],
    en: ["Have you had breakfast yet, {name}?", "A fresh new day. Let's begin!", "Is your morning coffee ready, {name}?", "The sun is up. Let's get going!"]
  },
  noon: {
    vi: ["Trưa rồi, bạn ăn cơm chưa, {name}?", "Giờ nghỉ trưa rồi, ăn gì ngon chưa bạn?", "Nghỉ ngơi một chút giữa ngày nhé, {name}!"],
    en: ["It's lunchtime. Have you eaten, {name}?", "Take a little break at midday, {name}!"]
  },
  afternoon: {
    vi: ["Buổi chiều rồi, bạn còn nhiều việc không, {name}?", "Chiều rồi, uống thêm chút nước cho tỉnh táo nhé!", "Cố thêm chút nữa là đến giờ nghỉ rồi, {name}!"],
    en: ["Afternoon already. Still lots to do, {name}?", "Have some water to keep you sharp this afternoon!"]
  },
  evening: {
    vi: ["Tối rồi, hôm nay của bạn thế nào, {name}?", "Ăn tối chưa bạn? Nghỉ ngơi một chút nhé!", "Buổi tối thư thả, mình trò chuyện chút nhé, {name}?"],
    en: ["Good evening! How was your day, {name}?", "Have you had dinner yet? Take a little rest."]
  },
  night: {
    vi: ["Khuya rồi, bạn chưa ngủ sao, {name}?", "Đêm yên tĩnh, mình ngồi nghĩ cùng bạn nhé, {name}.", "Thức khuya nhớ giữ sức khoẻ nhé, {name}!"],
    en: ["It's late. Still up, {name}?", "A quiet night. Let's think together, {name}."]
  },
  monday: {
    vi: ["Thứ Hai rồi, nhẹ nhàng thôi nào, {name}!", "Đầu tuần mới, cùng đặt mục tiêu nhỏ nhé, {name}."],
    en: ["It's Monday. Let's ease in, {name}!"]
  },
  friday: {
    vi: ["Thứ Sáu rồi, cố thêm chút nữa là cuối tuần, {name}!", "Thứ Sáu vui vẻ, {name}! Cuối tuần bạn có kế hoạch gì chưa?"],
    en: ["It's Friday! Almost the weekend, {name}!"]
  },
  weekend: {
    vi: ["Cuối tuần vui vẻ nhé, {name}!", "Cuối tuần rồi, bạn định làm gì đây?", "Hôm nay cứ thong thả thôi, {name}."],
    en: ["Happy weekend, {name}!", "It's the weekend. Any plans, {name}?"]
  }
};

function cwxCtxLines(date, key) {
  const d = date || new Date();
  const h = d.getHours(), dow = d.getDay();
  const part = h < 5 ? "night" : h < 11 ? "morning" : h < 13 ? "noon" : h < 18 ? "afternoon" : h < 22 ? "evening" : "night";
  const out = [...CWX_GREET_CTX[part][key]];
  if (dow === 1) out.push(...CWX_GREET_CTX.monday[key]);
  if (dow === 5) out.push(...CWX_GREET_CTX.friday[key]);
  if (dow === 0 || dow === 6) out.push(...CWX_GREET_CTX.weekend[key]);
  return out;
}

const CWX_BIRTHDAY = {
  vi: ["Chúc mừng sinh nhật, {name}!", "Sinh nhật vui vẻ nhé, {name}! Chúc bạn mọi điều như ý.", "Hôm nay là ngày của bạn, {name}! Chúc mừng sinh nhật!", "Thêm một tuổi mới, thêm nhiều niềm vui mới, {name}!"],
  en: ["Happy birthday, {name}!", "Wishing you a wonderful birthday, {name}!", "Today is your day, {name}! Happy birthday!", "Another year older, another year brighter, {name}!"]
};

// Tìm dịp của ngày `date`, trả về câu chào (đã chọn theo `pick`), hoặc null.
// Thứ tự ưu tiên: sinh nhật > Tết và ngày lễ trong CWX_EVENTS. s.greetDemo = id dịp đang xem thử.
function cwxOccasion(s, date, vi, pick) {
  if (!s.greetOccasion && !s.greetDemo) return null;
  const d = date || new Date();
  const p = typeof pick === "number" && pick >= 0 && pick < 1 ? pick : 0;
  const key = vi ? "vi" : "en";
  const one = (list) => list[Math.floor(p * list.length)];
  const bd = /^(\d{1,2})[\/.\-](\d{1,2})$/.exec(String(s.greetBirthday || ""));
  if (s.greetDemo === "birthday" || (!s.greetDemo && bd && +bd[1] === d.getDate() && +bd[2] === d.getMonth() + 1)) return one(CWX_BIRTHDAY[key]);
  const c = cwxDayCtx(d);
  const ev = s.greetDemo ? CWX_EVENTS.find((e) => e.id === s.greetDemo) : CWX_EVENTS.find((e) => e.test(c));
  if (!ev) return null;
  const n = s.greetDemo && ev.id === "demtet" ? 7 : c.toTet;
  return one(ev[key]).replace(/\{n\}/g, String(n));
}

// pick: số 0..1 chọn câu ngẫu nhiên (nơi gọi giữ nguyên giá trị này để câu không đổi liên tục).
function cwxGreeting(raw, date, pick) {
  const s = cwxLoad(raw);
  const h = (date || new Date()).getHours();
  const vi = s.greetLang !== "en";
  const name = String(s.greetName || "").normalize("NFC").trim().slice(0, 40);
  let word;
  if (vi) word = h < 5 ? "Khuya rồi" : h < 11 ? "Chào buổi sáng" : h < 13 ? "Chào buổi trưa" : h < 18 ? "Chào buổi chiều" : h < 22 ? "Chào buổi tối" : "Khuya rồi";
  else word = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : h < 22 ? "Good evening" : "Good night";

  const dow = (date || new Date()).getDay();
  const day = vi ? ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][dow] : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][dow];
  if (s.greetMode === "time" || s.greetMode === "random") {
    const o = cwxOccasion(s, date, vi, pick);
    if (o) return cwxFillGreet(o, name, word, day);
  }
  if (s.greetMode === "help") return vi ? "Hôm nay mình giúp được gì cho bạn?" : "How can I help you today?";
  if (s.greetMode === "custom") {
    const t = cwxFillGreet(String(s.greetCustom || ""), name, word).slice(0, 120);
    if (t) return t;
  }
  if (s.greetMode === "random") {
    const key = vi ? "vi" : "en";
    const mine = String(s.greetLines || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 80);
    // Câu theo buổi / thứ trong tuần chỉ trộn vào "Thân thiện" và "Tất cả", để các chủ đề nhập vai giữ nguyên giọng.
    const ctx = cwxCtxLines(date, key);
    const list = s.greetTopic === "all"
      ? [...Object.values(CWX_GREET_TOPICS).flatMap((t) => t[key]), ...ctx, ...mine]
      : s.greetTopic === "mine"
        ? (mine.length ? mine : CWX_GREET_TOPICS.friendly[key])
        : s.greetTopic === "friendly"
          ? [...CWX_GREET_TOPICS.friendly[key], ...ctx]
          : CWX_GREET_TOPICS[s.greetTopic][key];
    const p = typeof pick === "number" && pick >= 0 && pick < 1 ? pick : 0;
    return cwxFillGreet(list[Math.floor(p * list.length)], name, word, day);
  }
  return name ? `${word}, ${name}` : word;
}

// ---------- Chủ đề động (kiểu Discord) ----------

function cwxRand(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cwxStarShadow(n, seed, glow, yMax) {
  const r = cwxRand(seed);
  const a = [];
  for (let i = 0; i < n; i++) {
    const x = (r() * 100).toFixed(1);
    const y = (r() * yMax).toFixed(1);
    const al = (0.45 + r() * 0.55).toFixed(2);
    a.push(`${x}vw ${y}vh ${glow}px ${glow ? 1 : 0}px rgba(255,255,255,${al})`);
  }
  return a.join(",");
}

// 3 lớp sao (nhỏ, vừa, lớn có quầng sáng), mỗi lớp nhấp nháy nhịp khác nhau.
function cwxStarLayers(seed, yMax = 100, k = 1) {
  const L = [
    [Math.round(130 * k), 1, 0, "5s", "0s"],
    [Math.round(55 * k), 2, 0, "7s", "-2s"],
    [Math.round(14 * k), 3, 3, "9s", "-4s"]
  ];
  return L.map(([n, sz, glow, dur, del], i) =>
    `<i class="st" style="width:${sz}px;height:${sz}px;box-shadow:${cwxStarShadow(n, seed * 10 + i, glow, yMax)};animation:cwx-twinkle ${dur} ease-in-out ${del} infinite"></i>`
  ).join("");
}

function cwxShooting(list) {
  return list.map(([x, y, t, dl]) =>
    `<i class="sh" style="--x:${x}vw;--y:${y}vh;--t:${t}s;--dl:${dl}s"></i>`
  ).join("");
}

// Các đám màu mờ trôi chậm. list: [màu, left, top, cỡ(vw), độ đặc, giây, trễ]
function cwxBlobs(list, cls) {
  return list.map(([c, l, t, s, o, dur, dl]) =>
    `<i class="${cls || "bl"}" style="left:${l};top:${t};width:${s}vw;height:${s}vw;background:radial-gradient(circle,${c},transparent 68%);opacity:${o};animation-duration:${dur}s;animation-delay:${dl}s"></i>`
  ).join("");
}

// Mây. list: [left, top, rộng(vw), cao(vh), giây, trễ]
function cwxClouds(list, color) {
  return list.map(([l, t, w, h, dur, dl]) =>
    `<i class="cl" style="--c:${color};left:${l}vw;top:${t}vh;width:${w}vw;height:${h}vh;animation-duration:${dur}s;animation-delay:${dl}s"></i>`
  ).join("");
}

function cwxPetals(n, seed, colors) {
  const r = cwxRand(seed);
  let o = "";
  for (let i = 0; i < n; i++) {
    o += `<i class="pt" style="--l:${(r() * 104 - 2).toFixed(1)}vw;--s:${(10 + r() * 14).toFixed(1)}px;--c:${colors[i % colors.length]};--t:${(11 + r() * 12).toFixed(1)}s;--dl:${(-r() * 22).toFixed(1)}s;--dx:${((r() - 0.3) * 28).toFixed(0)}vw;--rot:${(180 + r() * 360).toFixed(0)}deg"></i>`;
  }
  return o;
}

function cwxRain(n, seed, color, tMin, tVar) {
  const r = cwxRand(seed);
  let o = "";
  for (let i = 0; i < n; i++) {
    o += `<i class="rn" style="--l:${(r() * 128).toFixed(1)}vw;--h:${(40 + r() * 70).toFixed(0)}px;--c:${color};--t:${(tMin + r() * tVar).toFixed(2)}s;--dl:${(-r() * 3).toFixed(2)}s"></i>`;
  }
  return o;
}

// Hạt bụi / bong bóng / hạt cát trôi từ vị trí xuất phát theo (dx, dy).
function cwxDust(n, seed, colors, o) {
  o = { dx: 40, dy: -30, size: [2, 5], y: [0, 100], t: [12, 26], ...(o || {}) };
  const r = cwxRand(seed);
  let out = "";
  for (let i = 0; i < n; i++) {
    out += `<i class="dt" style="--l:${(r() * 100).toFixed(1)}vw;--y:${(o.y[0] + r() * (o.y[1] - o.y[0])).toFixed(1)}vh;--s:${(o.size[0] + r() * (o.size[1] - o.size[0])).toFixed(1)}px;--c:${colors[i % colors.length]};--dx:${(o.dx * (0.6 + r() * 0.8)).toFixed(0)}vw;--dy:${(o.dy * (0.7 + r() * 0.6)).toFixed(0)}vh;--t:${(o.t[0] + r() * (o.t[1] - o.t[0])).toFixed(1)}s;--dl:${(-r() * o.t[1]).toFixed(1)}s"></i>`;
  }
  return out;
}

function cwxSparkles(n, seed, colors, size) {
  size = size || [8, 20];
  const r = cwxRand(seed);
  let o = "";
  for (let i = 0; i < n; i++) {
    o += `<i class="sp" style="left:${(r() * 100).toFixed(1)}vw;top:${(r() * 100).toFixed(1)}vh;--s:${(size[0] + r() * (size[1] - size[0])).toFixed(1)}px;--c:${colors[i % colors.length]};--t:${(3 + r() * 5).toFixed(1)}s;--dl:${(-r() * 8).toFixed(1)}s"></i>`;
  }
  return o;
}

const cwxDim = `<b class="dim"></b>`;

const CWX_THEMES = {
  aurora: {
    name: "Aurora", tone: "dark",
    preview: "radial-gradient(ellipse at 28% 95%,rgba(52,211,153,.8),transparent 55%),radial-gradient(ellipse at 75% 85%,rgba(96,165,250,.7),transparent 55%),linear-gradient(#020617,#0b2a3f)",
    base: "radial-gradient(ellipse at 50% 115%,#0f3d4a 0%,#071a30 45%,#020617 100%)",
    html() {
      const strips = [
        ["#34d399", 6, 24, 0], ["#2dd4bf", 22, 31, -8], ["#60a5fa", 40, 27, -4],
        ["#a78bfa", 58, 35, -12], ["#4ade80", 74, 29, -6], ["#22d3ee", 88, 33, -15]
      ];
      return cwxStarLayers(1, 70, 0.9)
        + `<i class="glow" style="left:0;right:0;bottom:-28vh;height:62vh;background:radial-gradient(ellipse at 50% 100%,rgba(52,211,153,.38),transparent 65%)"></i>`
        + strips.map(([c, l, t, d]) => `<i class="au" style="--c:${c};left:${l}vw;--t:${t}s;animation-delay:${d}s"></i>`).join("")
        + cwxDim;
    }
  },
  starry: {
    name: "Starry Night", tone: "dark",
    preview: "radial-gradient(circle at 20% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 72% 22%,#fff 0 1px,transparent 2px),radial-gradient(circle at 55% 66%,#fff 0 1px,transparent 2px),radial-gradient(circle at 85% 70%,#fff 0 1px,transparent 2px),radial-gradient(ellipse at 50% 125%,#3730a3,#02030a 70%)",
    base: "radial-gradient(ellipse at 50% 125%,#1e1b4b 0%,#0b1026 45%,#02030a 100%)",
    html() {
      return cwxStarLayers(2, 100, 1.5)
        + `<i class="mw"></i>`
        + cwxShooting([[55, 6, 11, 2], [30, 14, 17, 9]])
        + cwxDim;
    }
  },
  nebula: {
    name: "Nebula", tone: "dark",
    preview: "radial-gradient(circle at 25% 30%,rgba(192,38,211,.85),transparent 50%),radial-gradient(circle at 78% 60%,rgba(67,56,202,.85),transparent 55%),radial-gradient(circle at 40% 100%,rgba(8,145,178,.7),transparent 50%),#07040f",
    base: "#07040f",
    html() {
      return cwxStarLayers(3, 100, 1)
        + cwxBlobs([
          ["#c026d3", "-10vw", "-15vh", 62, 0.5, 26, 0], ["#4338ca", "45vw", "10vh", 66, 0.55, 32, -9],
          ["#0e7490", "10vw", "50vh", 58, 0.45, 29, -5], ["#e11d48", "55vw", "55vh", 44, 0.3, 36, -14]
        ], "nb")
        + cwxDim;
    }
  },
  dusk: {
    name: "Dusk", tone: "dark",
    preview: "linear-gradient(180deg,#0b1020,#26246b 32%,#6b4a9e 62%,#d58aa8 90%)",
    base: "linear-gradient(180deg,#0b1020 0%,#26246b 32%,#6b4a9e 62%,#d58aa8 88%,#f3b6a0 100%)",
    html() {
      return cwxStarLayers(4, 52, 0.9)
        + cwxBlobs([["#f0a3b5", "8vw", "60vh", 82, 0.55, 26, 0], ["#8b5cf6", "-20vw", "18vh", 70, 0.4, 34, -10]], "nb")
        + cwxClouds([[5, 46, 70, 8, 70, 0], [38, 58, 60, 7, 85, -30]], "rgba(255,255,255,.12)")
        + cwxDim;
    }
  },
  sunset: {
    name: "Sunset", tone: "dark",
    preview: "linear-gradient(180deg,#2d1b4e,#7b2d6b 30%,#d94a6a 58%,#ff8a4c 84%,#ffc56b)",
    base: "linear-gradient(180deg,#2d1b4e 0%,#7b2d6b 28%,#d94a6a 56%,#ff8a4c 82%,#ffc56b 100%)",
    html() {
      return cwxStarLayers(5, 26, 0.5)
        + `<i class="sn" style="left:12vw;bottom:-44vw;width:76vw;height:76vw;--c1:rgba(255,230,160,.95);--c2:rgba(255,140,90,.5)"></i>`
        + cwxClouds([[8, 24, 70, 9, 60, 0], [40, 40, 55, 7, 75, -20], [-10, 55, 80, 10, 90, -40]], "rgba(255,200,200,.24)")
        + cwxDim;
    }
  },
  sea: {
    name: "Under the Sea", tone: "dark",
    preview: "repeating-linear-gradient(105deg,rgba(186,230,253,.22) 0 6px,transparent 6px 22px),linear-gradient(180deg,#0e7490,#075985 40%,#031525)",
    base: "linear-gradient(180deg,#0c5a80 0%,#075985 24%,#0b3a5c 60%,#031525 100%)",
    html() {
      const r = cwxRand(55);
      let rays = "";
      for (let i = 0; i < 6; i++) {
        rays += `<i class="ray" style="left:${(i * 17 + r() * 8 - 6).toFixed(1)}vw;width:${(8 + r() * 8).toFixed(1)}vw;animation-duration:${(14 + r() * 12).toFixed(1)}s;animation-delay:${(-r() * 20).toFixed(1)}s"></i>`;
      }
      let bubbles = "";
      for (let i = 0; i < 16; i++) {
        const s = (4 + r() * 10).toFixed(1);
        bubbles += `<i class="bb" style="left:${(r() * 100).toFixed(1)}vw;width:${s}px;height:${s}px;--dx:${((r() - 0.5) * 80).toFixed(0)}px;--t:${(14 + r() * 16).toFixed(1)}s;--dl:${(-r() * 25).toFixed(1)}s"></i>`;
      }
      return rays + bubbles + cwxDim;
    }
  },
  forest: {
    name: "Forest", tone: "dark",
    preview: "radial-gradient(circle at 70% 25%,rgba(253,230,138,.95) 0 2px,transparent 4px),radial-gradient(circle at 30% 55%,rgba(253,230,138,.9) 0 2px,transparent 4px),radial-gradient(ellipse at 50% 115%,#065f46,#010b08 70%)",
    base: "radial-gradient(ellipse at 50% 110%,#064e3b 0%,#022c22 45%,#010b08 100%)",
    html() {
      const r = cwxRand(77);
      let ff = "";
      for (let i = 0; i < 24; i++) {
        ff += `<i class="ff" style="left:${(r() * 100).toFixed(1)}vw;top:${(35 + r() * 62).toFixed(1)}vh;--ax:${((r() - 0.5) * 16).toFixed(1)}vw;--ay:${((r() - 0.5) * 14).toFixed(1)}vh;--t:${(14 + r() * 14).toFixed(1)}s;--b:${(2.5 + r() * 4).toFixed(1)}s;animation-delay:${(-r() * 20).toFixed(1)}s,${(-r() * 6).toFixed(1)}s"></i>`;
      }
      return cwxStarLayers(7, 40, 0.5)
        + `<i class="moon"></i>`
        + `<i class="mist" style="left:-20vw;bottom:-8vh;width:90vw;height:34vh;animation-duration:50s"></i>`
        + `<i class="mist" style="left:30vw;bottom:-12vh;width:90vw;height:30vh;animation-duration:64s;animation-delay:-25s"></i>`
        + ff + cwxDim;
    }
  },
  mint: {
    name: "Mint Apple", tone: "light",
    preview: "linear-gradient(140deg,#e8fbf0,#c9f3da 42%,#b9eebd 72%,#e3f7b8)",
    base: "linear-gradient(140deg,#e8fbf0 0%,#c9f3da 42%,#b9eebd 72%,#e3f7b8 100%)",
    html() {
      return cwxBlobs([
        ["#6ee7b7", "-10vw", "-12vh", 60, 0.55, 28, 0], ["#bef264", "50vw", "20vh", 58, 0.5, 34, -9],
        ["#86efac", "8vw", "52vh", 54, 0.45, 30, -5], ["#fef08a", "62vw", "-8vh", 34, 0.4, 38, -14]
      ])
        + cwxDust(18, 31, ["rgba(255,255,255,.9)", "rgba(134,239,172,.75)"], { dx: 6, dy: -110, size: [5, 14], y: [70, 105], t: [16, 30] })
        + cwxDim;
    }
  },
  citrus: {
    name: "Citrus Sherbert", tone: "light",
    preview: "linear-gradient(155deg,#fff8dc,#ffe6a8 34%,#ffc880 66%,#ffb4a2)",
    base: "linear-gradient(155deg,#fff8dc 0%,#ffe6a8 34%,#ffc880 66%,#ffb4a2 100%)",
    html() {
      return cwxBlobs([
        ["#fb923c", "-12vw", "-10vh", 62, 0.5, 28, 0], ["#fde047", "48vw", "-6vh", 54, 0.6, 33, -8],
        ["#a3e635", "50vw", "52vh", 50, 0.4, 36, -12], ["#fda4af", "-6vw", "54vh", 56, 0.45, 30, -4]
      ])
        + cwxSparkles(14, 41, ["#ffffff", "#fff7ae"], [6, 16])
        + cwxDim;
    }
  },
  raincloud: {
    name: "Retro Raincloud", tone: "dark",
    preview: "linear-gradient(180deg,#171a35,#2a2f57 38%,#3c3c68 68%,#53456f)",
    base: "linear-gradient(180deg,#171a35 0%,#2a2f57 38%,#3c3c68 68%,#53456f 100%)",
    html() {
      return cwxBlobs([["#e879a8", "28vw", "68vh", 62, 0.3, 32, -6]], "nb")
        + cwxClouds([[-6, 0, 60, 16, 80, 0], [34, 4, 56, 14, 95, -30], [62, -2, 52, 15, 70, -15]], "rgba(190,200,255,.24)")
        + cwxRain(70, 21, "rgba(170,200,255,.7)", 0.8, 0.8)
        + cwxDim;
    }
  },
  hanami: {
    name: "Hanami", tone: "light",
    preview: "linear-gradient(180deg,#fff4f8,#ffdce9 48%,#ffc7da)",
    base: "linear-gradient(180deg,#fff4f8 0%,#ffdce9 48%,#ffc7da 100%)",
    html() {
      return cwxBlobs([
        ["#fbcfe8", "-8vw", "-10vh", 58, 0.7, 30, 0], ["#fda4af", "52vw", "40vh", 56, 0.45, 34, -10],
        ["#fff", "30vw", "-14vh", 46, 0.7, 38, -6]
      ])
        + cwxPetals(28, 17, ["#f9a8d4", "#fbcfe8", "#fda4af", "#fff1f7", "#f472b6"])
        + cwxDim;
    }
  },
  sunrise: {
    name: "Sunrise", tone: "light",
    preview: "linear-gradient(180deg,#ffe9c7,#ffd1a1 30%,#ffb5a0 60%,#f7a8c8)",
    base: "linear-gradient(180deg,#ffe9c7 0%,#ffd1a1 30%,#ffb5a0 60%,#f7a8c8 100%)",
    html() {
      return `<i class="sn" style="left:22vw;bottom:-36vw;width:56vw;height:56vw;--c1:rgba(255,246,196,1);--c2:rgba(255,196,120,.65)"></i>`
        + cwxClouds([[4, 30, 60, 9, 70, 0], [44, 46, 56, 8, 85, -35], [-8, 58, 70, 9, 95, -50]], "rgba(255,255,255,.6)")
        + cwxSparkles(10, 51, ["#fff", "#fff1c9"], [6, 14])
        + cwxDim;
    }
  },
  cotton: {
    name: "Cotton Candy", tone: "light",
    preview: "linear-gradient(135deg,#ffd9f3,#e6d9ff 48%,#cdeeff)",
    base: "linear-gradient(135deg,#ffd9f3 0%,#e6d9ff 48%,#cdeeff 100%)",
    html() {
      return cwxBlobs([
        ["#ff9ad5", "-10vw", "-12vh", 58, 0.55, 28, 0], ["#b79cff", "50vw", "10vh", 56, 0.5, 33, -8],
        ["#8ed8ff", "8vw", "54vh", 56, 0.5, 31, -5], ["#b8f5d8", "58vw", "58vh", 38, 0.4, 36, -13]
      ])
        + cwxSparkles(22, 61, ["#ffffff", "#ffd1f0", "#d9ccff"], [8, 20])
        + cwxDim;
    }
  },
  lofi: {
    name: "LoFi Vibes", tone: "dark",
    preview: "linear-gradient(165deg,#1a1233,#2f2154 38%,#4a2f6b 70%,#6b3a73)",
    base: "linear-gradient(165deg,#1a1233 0%,#2f2154 38%,#4a2f6b 70%,#6b3a73 100%)",
    html() {
      return cwxStarLayers(8, 45, 0.6)
        + cwxBlobs([["#ff9a5a", "-10vw", "56vh", 62, 0.4, 30, 0], ["#6d5bd0", "50vw", "-10vh", 60, 0.4, 34, -12]], "nb")
        + cwxRain(36, 52, "rgba(190,170,255,.5)", 1.2, 1.2)
        + cwxDust(14, 53, ["rgba(255,190,120,.8)", "rgba(255,230,190,.7)"], { dx: 6, dy: -60, size: [2, 4], y: [50, 100], t: [20, 34] })
        + cwxDim;
    }
  },
  khaki: {
    name: "Desert Khaki", tone: "light",
    preview: "linear-gradient(180deg,#f6ecd4,#ecdcb2 40%,#dfc28f 75%,#cfa974)",
    base: "linear-gradient(180deg,#f6ecd4 0%,#ecdcb2 40%,#dfc28f 75%,#cfa974 100%)",
    html() {
      return `<i class="sn" style="left:62vw;top:-10vw;width:34vw;height:34vw;--c1:rgba(255,251,230,.95);--c2:rgba(255,226,160,.5)"></i>`
        + `<i class="dn" style="--l:-10vw;--h:30vh;--c:rgba(190,140,80,.3)"></i>`
        + `<i class="dn" style="--l:30vw;--h:21vh;--c:rgba(160,110,60,.28)"></i>`
        + cwxDust(28, 62, ["rgba(170,120,70,.5)", "rgba(255,240,200,.75)"], { dx: 70, dy: -6, size: [2, 5], y: [40, 100], t: [10, 20] })
        + cwxDim;
    }
  },
  chroma: {
    name: "Chroma Glow", tone: "dark",
    preview: "conic-gradient(from 0deg at 50% 50%,#ff0080,#ff8c00,#40e0d0,#7928ca,#ff0080)",
    base: "#0c0716",
    html() {
      return `<i class="hue"></i><i class="vg"></i>`
        + cwxSparkles(18, 71, ["#ffffff", "#ffd1f7", "#c9f0ff"], [6, 14])
        + cwxDim;
    }
  },
  crimson: {
    name: "Crimson Moon", tone: "dark",
    preview: "radial-gradient(circle at 74% 24%,#ff8a7a 0 9%,rgba(225,29,72,.5) 14%,transparent 26%),radial-gradient(ellipse at 50% 120%,#5a0f1c,#0a0206 70%)",
    base: "radial-gradient(ellipse at 50% 120%,#5a0f1c 0%,#2a0710 45%,#0a0206 100%)",
    html() {
      return cwxStarLayers(9, 60, 0.8)
        + `<i class="mn" style="right:11vw;top:8vh;--s:clamp(70px,12vw,170px);--c:radial-gradient(circle at 38% 36%,#ff9a8a,#e11d48 55%,#9f1239);--g:rgba(225,29,72,.38)"></i>`
        + cwxBlobs([["#be123c", "-10vw", "50vh", 64, 0.4, 32, 0], ["#7f1d1d", "50vw", "62vh", 56, 0.45, 38, -12]], "nb")
        + cwxDim;
    }
  },
  blurple: {
    name: "Midnight Blurple", tone: "dark",
    preview: "linear-gradient(165deg,#090b26,#161a63 42%,#2c32b0 75%,#5865f2)",
    base: "linear-gradient(165deg,#090b26 0%,#161a63 42%,#2c32b0 75%,#5865f2 100%)",
    html() {
      return cwxStarLayers(10, 100, 1.2)
        + cwxBlobs([
          ["#5865f2", "50vw", "-14vh", 70, 0.5, 30, 0], ["#8b5cf6", "-12vw", "30vh", 64, 0.45, 34, -10],
          ["#38bdf8", "30vw", "60vh", 50, 0.3, 38, -6]
        ], "nb")
        + cwxSparkles(10, 81, ["#c7d2fe", "#ffffff"], [6, 14])
        + cwxDim;
    }
  },
  mars: {
    name: "Mars", tone: "dark",
    preview: "linear-gradient(180deg,#240c09,#5e2316 30%,#a63f1d 62%,#e0793e 88%)",
    base: "linear-gradient(180deg,#240c09 0%,#5e2316 30%,#a63f1d 62%,#e0793e 88%,#f2a766 100%)",
    html() {
      return cwxStarLayers(11, 30, 0.5)
        + `<i class="sn" style="left:68vw;top:11vh;width:12vw;height:12vw;--c1:rgba(255,236,214,.95);--c2:rgba(255,170,110,.35)"></i>`
        + `<i class="dn" style="--l:-10vw;--h:26vh;--c:rgba(60,20,10,.5)"></i>`
        + `<i class="dn" style="--l:25vw;--h:16vh;--c:rgba(40,12,6,.55)"></i>`
        + cwxDust(34, 111, ["rgba(255,190,140,.55)", "rgba(255,230,200,.45)"], { dx: 80, dy: -8, size: [2, 6], y: [25, 95], t: [9, 18] })
        + cwxDim;
    }
  },
  storm: {
    name: "Retro Storm", tone: "dark",
    preview: "linear-gradient(180deg,#070d1f,#14203d 40%,#22335a 78%,#2f4a73)",
    base: "linear-gradient(180deg,#070d1f 0%,#14203d 40%,#22335a 78%,#2f4a73 100%)",
    html() {
      return cwxClouds([[-8, -4, 60, 18, 75, 0], [32, 2, 62, 16, 90, -30], [60, -4, 56, 18, 65, -12]], "rgba(120,140,190,.34)")
        + `<i class="lt"></i>`
        + cwxRain(90, 121, "rgba(160,200,255,.65)", 0.55, 0.5)
        + cwxDim;
    }
  },
  neon: {
    name: "Neon Nights", tone: "dark",
    preview: "linear-gradient(180deg,#08011c,#17053a 40%,#3a0b5e 68%,#690f6c)",
    base: "linear-gradient(180deg,#08011c 0%,#17053a 40%,#3a0b5e 68%,#690f6c 100%)",
    html() {
      return cwxStarLayers(12, 42, 0.7)
        + cwxBlobs([["#22d3ee", "-10vw", "18vh", 50, 0.25, 30, 0]], "nb")
        + `<i class="sn" style="left:32vw;bottom:-4vh;width:36vw;height:36vw;--c1:#ffd36b;--c2:rgba(255,43,214,.55)"></i>`
        + `<i class="grid" style="--c:rgba(255,43,214,.6)"></i>`
        + cwxDim;
    }
  },
  strawberry: {
    name: "Strawberry Lemonade", tone: "light",
    preview: "linear-gradient(140deg,#ffe0ea,#ffbdd0 38%,#ffe3a6 78%,#fff2a8)",
    base: "linear-gradient(140deg,#ffe0ea 0%,#ffbdd0 38%,#ffe3a6 78%,#fff2a8 100%)",
    html() {
      return cwxBlobs([
        ["#fb7185", "-10vw", "-10vh", 62, 0.5, 28, 0], ["#fde047", "52vw", "30vh", 58, 0.55, 32, -9],
        ["#fda4af", "45vw", "-12vh", 44, 0.45, 36, -14], ["#fef08a", "-8vw", "56vh", 50, 0.5, 30, -5]
      ])
        + cwxDust(22, 141, ["rgba(255,255,255,.85)", "rgba(244,63,94,.5)", "rgba(253,224,71,.7)"], { dx: 6, dy: -110, size: [4, 11], y: [70, 105], t: [14, 28] })
        + cwxSparkles(10, 142, ["#ffffff", "#fff3b0"], [6, 14])
        + cwxDim;
    }
  }
};

function cwxThemeCSS() {
  return `
#cwx-bg i,#cwx-bg b{display:block;position:absolute;pointer-events:none;font-style:normal}
#cwx-bg .dim{inset:0;background:var(--dimc,#000);opacity:var(--dim,0)}
#cwx-bg .vg{inset:0;background:radial-gradient(ellipse at center,transparent 38%,rgba(8,4,18,.62))}
#cwx-bg .st{left:0;top:0;border-radius:50%;background:transparent}
#cwx-bg .au{top:6vh;height:64vh;width:24vw;margin-left:-6vw;background:linear-gradient(to top,transparent,var(--c) 40%,transparent);opacity:.5;filter:blur(26px);mix-blend-mode:screen;transform-origin:50% 100%;animation:cwx-sway var(--t) ease-in-out infinite alternate;will-change:transform}
#cwx-bg .mw{left:-20vw;top:28vh;width:140vw;height:28vh;transform:rotate(-24deg);background:linear-gradient(90deg,transparent,rgba(165,180,252,.18),rgba(244,114,182,.11),rgba(165,180,252,.16),transparent);filter:blur(34px)}
#cwx-bg .sh{width:140px;height:2px;border-radius:2px;left:var(--x);top:var(--y);background:linear-gradient(90deg,transparent,#fff);box-shadow:0 0 8px 1px rgba(255,255,255,.45);opacity:0;animation:cwx-shoot var(--t) linear infinite;animation-delay:var(--dl)}
#cwx-bg .nb{border-radius:50%;filter:blur(70px);mix-blend-mode:screen;animation:cwx-drift 30s ease-in-out infinite alternate;will-change:transform}
#cwx-bg .bl{border-radius:50%;filter:blur(60px);animation:cwx-drift 30s ease-in-out infinite alternate;will-change:transform}
#cwx-bg .sn{border-radius:50%;background:radial-gradient(circle,var(--c1),var(--c2) 42%,transparent 70%);animation:cwx-breathe 10s ease-in-out infinite alternate;will-change:transform}
#cwx-bg .cl{border-radius:50%;background:radial-gradient(ellipse,var(--c,rgba(255,255,255,.2)),transparent 70%);filter:blur(24px);animation:cwx-drift-x 60s ease-in-out infinite alternate;will-change:transform}
#cwx-bg .ray{top:-10vh;height:125vh;background:linear-gradient(to bottom,rgba(186,230,253,.34),rgba(186,230,253,0) 78%);filter:blur(12px);transform-origin:50% 0;animation:cwx-ray 20s ease-in-out infinite alternate;will-change:transform}
#cwx-bg .bb{bottom:-4vh;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);opacity:0;animation:cwx-rise var(--t) linear infinite;animation-delay:var(--dl)}
#cwx-bg .ff{width:4px;height:4px;border-radius:50%;background:#fde68a;box-shadow:0 0 9px 3px rgba(253,230,138,.75);opacity:.2;animation:cwx-float var(--t) ease-in-out infinite,cwx-blink var(--b) ease-in-out infinite}
#cwx-bg .moon{right:12vw;top:9vh;width:9vw;height:9vw;min-width:60px;min-height:60px;border-radius:50%;background:radial-gradient(circle,rgba(254,249,195,.95) 0 28%,rgba(254,249,195,.25) 45%,transparent 70%)}
#cwx-bg .mist{border-radius:50%;background:radial-gradient(ellipse,rgba(110,231,183,.2),transparent 70%);filter:blur(30px);animation:cwx-drift-x 55s ease-in-out infinite alternate}
#cwx-bg .mn{width:var(--s);height:var(--s);border-radius:50%;background:var(--c);box-shadow:0 0 110px 36px var(--g);animation:cwx-breathe 12s ease-in-out infinite alternate}
#cwx-bg .pt{top:-6vh;left:var(--l);width:var(--s);height:calc(var(--s)*.72);border-radius:100% 0 100% 0;background:var(--c);opacity:0;animation:cwx-fall var(--t) linear infinite;animation-delay:var(--dl);will-change:transform}
#cwx-bg .rn{top:-14vh;left:var(--l);width:1.5px;height:var(--h);background:linear-gradient(transparent,var(--c));opacity:0;transform:rotate(12deg);animation:cwx-rain var(--t) linear infinite;animation-delay:var(--dl)}
#cwx-bg .dt{left:var(--l);top:var(--y);width:var(--s);height:var(--s);border-radius:50%;background:var(--c);opacity:0;animation:cwx-dust var(--t) linear infinite;animation-delay:var(--dl)}
#cwx-bg .sp{width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,var(--c),transparent 70%);animation:cwx-pulse var(--t) ease-in-out infinite;animation-delay:var(--dl)}
#cwx-bg .dn{bottom:-2vh;left:var(--l);width:120vw;height:var(--h);border-radius:50%/100% 100% 0 0;background:var(--c)}
#cwx-bg .hue{left:50%;top:50%;width:130vmax;height:130vmax;margin:-65vmax 0 0 -65vmax;background:conic-gradient(from 0deg,#ff0080,#ff8c00,#40e0d0,#7928ca,#ff0080);filter:blur(70px);opacity:.5;animation:cwx-spin 45s linear infinite;will-change:transform}
#cwx-bg .grid{left:-60vw;right:-60vw;bottom:-2vh;height:70vh;background-image:linear-gradient(var(--c) 1.5px,transparent 1.5px),linear-gradient(90deg,var(--c) 1.5px,transparent 1.5px);background-size:60px 60px;transform:perspective(560px) rotateX(52deg);transform-origin:50% 100%;-webkit-mask-image:linear-gradient(to top,#000 25%,transparent 92%);mask-image:linear-gradient(to top,#000 25%,transparent 92%);animation:cwx-grid 2.4s linear infinite}
#cwx-bg .lt{inset:0;background:radial-gradient(ellipse at 68% 0%,rgba(200,220,255,.75),transparent 60%);opacity:0;animation:cwx-flash 13s linear infinite}
@media(prefers-reduced-motion:reduce){#cwx-bg *{animation:none!important}}
@keyframes cwx-twinkle{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes cwx-sway{from{transform:translateX(-4vw) skewX(-14deg) scaleY(.8)}to{transform:translateX(5vw) skewX(12deg) scaleY(1.12)}}
@keyframes cwx-drift{from{transform:translate3d(-5vw,-3vh,0) scale(1)}to{transform:translate3d(6vw,4vh,0) scale(1.18)}}
@keyframes cwx-drift-x{from{transform:translateX(-12vw)}to{transform:translateX(12vw)}}
@keyframes cwx-shoot{0%{opacity:0;transform:translate3d(0,0,0) rotate(30deg)}1%{opacity:1}7%,100%{opacity:0;transform:translate3d(42vw,24vh,0) rotate(30deg)}}
@keyframes cwx-breathe{from{transform:scale(1);opacity:.85}to{transform:scale(1.1);opacity:1}}
@keyframes cwx-ray{from{transform:rotate(14deg);opacity:.25}to{transform:rotate(23deg);opacity:.65}}
@keyframes cwx-rise{0%{transform:translate3d(0,0,0);opacity:0}10%{opacity:.8}100%{transform:translate3d(var(--dx,20px),-110vh,0);opacity:0}}
@keyframes cwx-float{0%,100%{transform:translate3d(0,0,0)}33%{transform:translate3d(var(--ax),var(--ay),0)}66%{transform:translate3d(calc(var(--ax)*-.6),calc(var(--ay)*.5),0)}}
@keyframes cwx-blink{0%,100%{opacity:.08}50%{opacity:1}}
@keyframes cwx-fall{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}8%{opacity:.9}100%{transform:translate3d(var(--dx),115vh,0) rotate(var(--rot));opacity:.5}}
@keyframes cwx-rain{0%{transform:translate3d(0,0,0) rotate(12deg);opacity:0}12%{opacity:.8}100%{transform:translate3d(-26vh,128vh,0) rotate(12deg);opacity:.2}}
@keyframes cwx-dust{0%{transform:translate3d(0,0,0);opacity:0}15%{opacity:.8}85%{opacity:.6}100%{transform:translate3d(var(--dx),var(--dy),0);opacity:0}}
@keyframes cwx-pulse{0%,100%{opacity:.1;transform:scale(.5)}50%{opacity:1;transform:scale(1.2)}}
@keyframes cwx-spin{to{transform:rotate(360deg)}}
@keyframes cwx-grid{to{background-position:0 60px,0 0}}
@keyframes cwx-flash{0%,89%,100%{opacity:0}90%{opacity:.35}91%{opacity:.05}92.5%{opacity:.28}95%{opacity:0}}`;
}

// ---------- Màu ngả theo nền (sidebar, thanh tên, panel) ----------

// Màu đại diện của từng chủ đề, trộn vào bảng màu sáng/tối của app.
const CWX_TINT = {
  aurora: "#0f4a52", starry: "#26256b", nebula: "#4a1f80", dusk: "#4a3d94", sunset: "#8a2f6e", sea: "#0b5a80",
  forest: "#0a5a41", mint: "#7fd9a5", citrus: "#ffc070", raincloud: "#434a85", hanami: "#ff9fbd", sunrise: "#ffa384",
  cotton: "#c3a9ff", lofi: "#58367d", khaki: "#cfa56d", chroma: "#6a2fa3", crimson: "#8a1830", blurple: "#3f47d0",
  mars: "#b24a22", storm: "#2c4472", neon: "#6a12a8", strawberry: "#ff93b0"
};

function cwxMixHex(a, b) {
  const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const m = (i) => Math.round((n(a, i) + n(b, i)) / 2).toString(16).padStart(2, "0");
  return `#${m(0)}${m(1)}${m(2)}`;
}

// Màu nền chủ đạo để ngả panel, hoặc "" nếu không cần (rgb: màu trung bình của ảnh, content script đo).
function cwxPanelTint(raw, tone, rgb) {
  const s = cwxLoad(raw);
  if (!tone || !s.enabled || s.bgMode === "none" || cwxNum(s.tintAmount, 0, 100, 60) === 0) return "";
  let t = "";
  if (s.bgMode === "theme") t = CWX_TINT[cwxThemeKey(s)] || "";
  else if (s.bgMode === "color") t = s.bgColor;
  else if (s.bgMode === "gradient") t = CWX_HEX.test(s.bgColor) && CWX_HEX.test(s.bgColor2) ? cwxMixHex(s.bgColor, s.bgColor2) : s.bgColor;
  else if (cwxIsImg(s)) t = rgb || "";
  return CWX_HEX.test(t) ? t : "";
}

// Trọng số (%) màu nền trộn vào từng biến màu, ở mức ngả 60%.
const CWX_TINT_W = {
  dark: { "--sidebar": 42, "--bg": 30, "--surface": 26, "--surface-2": 34, "--hover": 36, "--border": 32, "--user": 34 },
  light: { "--sidebar": 36, "--bg": 22, "--surface": 14, "--surface-2": 30, "--hover": 36, "--border": 34, "--user": 30 }
};

// filter CSS cho tinh chỉnh màu của ảnh, "" nếu để mặc định.
function cwxImgFilter(raw) {
  const s = cwxLoad(raw);
  const b = cwxNum(s.imgBright, 20, 200, 100), c = cwxNum(s.imgContrast, 20, 200, 100);
  const sa = cwxNum(s.imgSat, 0, 300, 100), h = cwxNum(s.imgHue, -180, 180, 0), g = cwxNum(s.imgGray, 0, 100, 0);
  const f = [];
  if (b !== 100) f.push(`brightness(${b / 100})`);
  if (c !== 100) f.push(`contrast(${c / 100})`);
  if (sa !== 100) f.push(`saturate(${sa / 100})`);
  if (h !== 0) f.push(`hue-rotate(${h}deg)`);
  if (g !== 0) f.push(`grayscale(${g / 100})`);
  return f.join(" ");
}

// ---------- CSS ghi đè giao diện ----------

// Bảng màu của app (lấy từ style.css) để ép tông sáng/tối theo nền.
const CWX_PALETTE = {
  light: {
    "color-scheme": "light", "--bg": "#fbfbfc", "--sidebar": "#f4f4f6", "--surface": "#ffffff", "--surface-2": "#f1f1f4",
    "--text": "#24252a", "--muted": "#777982", "--border": "#e4e4e9", "--accent": "#22242a", "--hover": "#e9e9ee",
    "--user": "#e8e8ed", "--send": "#24272f", "--send-text": "#ffffff"
  },
  dark: {
    "color-scheme": "dark", "--bg": "#1a1b1f", "--sidebar": "#16171a", "--surface": "#23252a", "--surface-2": "#2b2d33",
    "--text": "#f0f0f3", "--muted": "#a1a3ad", "--border": "#303238", "--accent": "#ececf1", "--hover": "#303238",
    "--user": "#303238", "--send": "#9bbcf0", "--send-text": "#171a20"
  }
};

function cwxCssString(t) {
  return String(t).replace(/[\\"]/g, "\\$&").replace(/[\r\n]+/g, " ");
}

// Màu nhấn đang dùng ("" = giữ màu cam gốc của app). appTone: "light" | "dark" theo giao diện app.
function cwxAccentColor(raw, tone, appTone) {
  const s = cwxLoad(raw);
  if (!s.enabled || s.accentMode === "off") return "";
  return s.accentSingle;
}

// Trả về CSS ghi đè cho trang (không chứa ảnh nền, phần đó xử lý riêng).
// tone: "light" | "dark" | null (xem cwxResolveTone).
function cwxBuildCSS(raw, tone, tint, appTone) {
  const s = cwxLoad(raw);
  const hex = (v) => (typeof v === "string" && CWX_HEX.test(v) ? v : "");
  const out = [];

  // Tông sáng/tối ép theo nền. Đặt trước màu người dùng chọn để màu tự chọn vẫn thắng.
  if (tone === "light" || tone === "dark") {
    const k = cwxNum(s.tintAmount, 0, 100, 60) / 60;
    const w = CWX_TINT_W[tone];
    const decl = Object.entries(CWX_PALETTE[tone]).map(([name, v]) => {
      if (tint && w[name]) v = `color-mix(in srgb,${tint} ${Math.min(90, Math.round(w[name] * k))}%,${v})`;
      return `${name}:${v}!important;`;
    });
    out.push(`:root{${decl.join("")}}`);
  }

  // Khi tông panel đã bị ép theo nền (không phải "Theo app"), nút sáng/tối của app không còn tác dụng nên ẩn đi.
  if (tone === "light" || tone === "dark") out.push(`.theme-toggle{display:none!important}`);

  const vars = [];
  const ac = cwxAccentColor(s, tone, appTone);
  if (ac) vars.push(`--send:${ac}!important;--send-text:${cwxContrast(ac)}!important;`); // chỉ nút gửi / New Chat / nút chính
  if (hex(s.textColor)) vars.push(`--text:${s.textColor}!important;`);
  if (hex(s.userBubble)) vars.push(`--user:${s.userBubble}!important;`);
  if (vars.length) out.push(`:root{${vars.join("")}}`);

  if (hex(s.userBubble)) out.push(`.user-bubble{color:${cwxContrast(s.userBubble)}!important}`);
  if (hex(s.aiBubble)) {
    out.push(`.assistant-bubble{background:${s.aiBubble}!important;color:${cwxContrast(s.aiBubble)}!important;padding:10px 16px!important}`);
  }

  const font = String(s.font || "").replace(/[;{}<>\\]/g, "").trim();
  const wf = CWX_WEBFONTS[s.fontWeb];
  if (wf) out.push(`body,.app-shell button,.app-shell textarea,.app-shell input,.login-screen button,.login-screen input,.app-modal button,.app-modal input{font-family:"${wf.name}",${wf.fb}!important}`);
  else if (font) out.push(`body,.app-shell button,.app-shell textarea,.app-shell input,.login-screen button,.login-screen input,.app-modal button,.app-modal input{font-family:${font}!important}`);

  const fs = cwxNum(s.fontSize, 11, 22, 16);
  if (fs !== 16) out.push(`.message-bubble,.user-bubble,.composer textarea{font-size:${fs}px!important}`);

  const w = cwxNum(s.contentWidth, 500, 1400, 760);
  if (w !== 760) {
    out.push(
      `.chat-content{width:min(${w}px,calc(100% - 28px))!important}`,
      `.composer-area{width:min(${w + 20}px,calc(100% - 20px))!important}`
    );
  }

  const r = cwxNum(s.radius, 0, 28, 18);
  if (r !== 18) out.push(`.assistant-bubble,.user-bubble{border-radius:${r}px!important}`);

  if (s.hideModel) out.push(`.model-picker{display:none!important}`);
  if (s.hideAvatars) out.push(`.assistant-avatar,.user-avatar{display:none!important}`);
  if (s.hideAttach) out.push(`.composer-tools{display:none!important}`);
  if (s.hideBrand) out.push(`.sidebar-top .brand{visibility:hidden}`);
  if (s.noAnim) out.push(`*,*::before,*::after{animation:none!important;transition:none!important}`);

  // Lời chào: phần tử riêng #cwx-greet do content script dựng, không phụ thuộc CSS của app.
  // Khi bật, ẩn trạng thái trống mặc định của app để không bị hiện hai lần.
  if (s.greetOn) {
    // Nền mặc định của app (không đặt hình nền): không cần viền / bóng cho chữ.
    const plain = s.bgMode === "none";
    const shadow = plain ? "none" : tone === "light" ? "0 1px 14px rgba(255,255,255,.6)" : "0 1px 3px rgba(0,0,0,.35),0 2px 20px rgba(0,0,0,.5)";
    const iconShadow = tone === "light" ? "rgba(255,255,255,.7)" : "rgba(0,0,0,.45)";
    const stacked = s.greetLayout === "stacked";
    const isz = cwxNum(s.greetIconSize, 24, 120, 64);
    // Biểu tượng lời chào có màu riêng, KHÔNG đổi theo "Màu nhấn" (chỉ màu cam của app mới đổi).
    const ic = hex(s.greetIconColor) || CWX_ICON_ORANGE;
    const gf = CWX_WEBFONTS[s.greetFont];
    const fam = gf ? `"${gf.name}",${gf.fb}` : `"Source Serif 4","Noto Serif","Palatino Linotype","Times New Roman","DejaVu Serif",serif`;
    const anim = s.greetAnim;
    const boxAnim = anim === "fade" ? "animation:cwx-greet-in .5s cubic-bezier(.2,.7,.2,1) both" : "animation:none";
    const iconAnim = anim === "off" ? "animation:none" : "animation:cwx-icon-in .8s cubic-bezier(.2,.7,.2,1) both";
    out.push(
      `.message-list:empty::before,.message-list:empty::after{content:none!important}`,
      `#cwx-greet{position:fixed;z-index:1;display:flex;align-items:center;justify-content:center;gap:${stacked ? Math.round(isz * 0.22) : Math.round(isz * 0.34)}px;flex-direction:${stacked ? "column" : "row"};padding:0 24px 6vh;text-align:center;pointer-events:none;box-sizing:border-box;color:var(--text,#1f1e1d);text-shadow:${shadow};${boxAnim}}`,
      `#cwx-greet[hidden]{display:none}`,
      `#cwx-greet .gi{flex:none;display:block;width:${isz}px;height:${isz}px;color:${ic}!important;text-shadow:none;filter:${plain ? "none" : `drop-shadow(0 2px 10px ${iconShadow})`};${iconAnim}}`,
      `#cwx-greet .gi svg{display:block;width:100%;height:100%}`,
      `#cwx-greet .gt{font-family:${fam};font-weight:400;font-size:clamp(26px,4vw,40px);line-height:1.38;letter-spacing:0;word-spacing:0;text-rendering:optimizeLegibility;font-kerning:normal;font-synthesis:none;overflow-wrap:break-word;word-break:normal;text-wrap:balance;padding:.08em 0;max-width:min(100%,720px)}`,
      `#cwx-greet .w{display:inline-block;animation:cwx-word .7s cubic-bezier(.2,.7,.2,1) both}`,
      `#cwx-greet.noicon .gi{display:none}`,
      `@keyframes cwx-greet-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`,
      `@keyframes cwx-icon-in{from{opacity:0;transform:rotate(-80deg) scale(.55)}to{opacity:1;transform:none}}`,
      `@keyframes cwx-word{from{opacity:0;transform:translateY(.45em);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}`
    );
  }

  // Avatar của Claude: ảnh tròn cắt từ ảnh nền hoặc ảnh riêng.
  // "Ảnh nền" chỉ dùng được khi nền đang là ảnh (Liên kết / Tải lên). Nếu nền là chủ đề động, màu, gradient hoặc video,
  // dùng ảnh riêng đã chọn (nếu có) thay vì lặng lẽ giữ avatar mặc định.
  if (s.avatarMode !== "default") {
    const cssUrl = (u) => `url("${String(u).replace(/["\\\n\r]/g, (c) => encodeURIComponent(c))}")`;
    let au = "";
    if (s.avatarMode === "bg" && cwxIsImg(s) && !cwxIsVideo(s.bgImage)) au = cwxBgUrl(s);
    if (!au && s.avatarImage) au = cssUrl(s.avatarImage);
    if (au) {
      const sz = cwxNum(s.avatarSize, 20, 56, 30);
      const px = cwxNum(s.avatarPosX, 0, 100, 50), py = cwxNum(s.avatarPosY, 0, 100, 50);
      const z = cwxNum(s.avatarZoom, 100, 400, 100) / 100;
      // Dùng cả .assistant-avatar lẫn .message .assistant-avatar để thắng mọi quy tắc cũ của app, kể cả khi app sau này đổi bố cục.
      out.push(
        `.assistant-avatar,.message .assistant-avatar{position:relative!important;display:block!important;overflow:hidden!important;border-radius:50%!important;width:${sz}px!important;min-width:${sz}px!important;height:${sz}px!important;flex:0 0 ${sz}px!important;font-size:0!important;line-height:0!important;color:transparent!important;-webkit-text-fill-color:transparent!important;background:none!important;box-shadow:none!important}`,
        `.assistant-avatar::before,.message .assistant-avatar::before{content:"";position:absolute;inset:0;display:block;background-image:${au};background-position:${px}% ${py}%;background-size:cover;background-repeat:no-repeat;transform:scale(${z});transform-origin:${px}% ${py}%}`
      );
    }
  }

  // Hiệu ứng phủ lên nền (không áp dụng khi tắt chuyển động).
  if (s.fxMode !== "none" && CWX_FX[s.fxMode] && s.bgMode !== "none" && !s.noAnim) {
    out.push(cwxThemeCSS().replace(/#cwx-bg/g, "#cwx-fx"));
  }

  if (s.bgMode === "theme") out.push(cwxThemeCSS());

  if (s.bgMode !== "none") {
    const p = cwxNum(s.panelOpacity, 0, 100, 70);
    const b = cwxNum(s.panelBlur, 0, 40, 12);
    const glass = `backdrop-filter:blur(${b}px)!important;-webkit-backdrop-filter:blur(${b}px)!important;`;
    const noGlass = `backdrop-filter:none!important;-webkit-backdrop-filter:none!important;`;
    // Ảnh nằm trong khung chat: sidebar + thanh tên trong suốt, lộ nền mờ phía sau.
    const split = cwxIsImg(s) && s.bgScope !== "full" && cwxBgUrl(s);
    const so = cwxNum(s.sideOpacity, 0, 100, 20);
    out.push(
      `body,.app-shell,.main-panel,.login-screen{background:transparent!important}`,
      split
        ? `.sidebar{background:color-mix(in srgb,var(--sidebar) ${so}%,transparent)!important;${noGlass}}`
        : `.sidebar{background:color-mix(in srgb,var(--sidebar) ${p}%,transparent)!important;${glass}}`,
      split
        ? `.topbar{background:color-mix(in srgb,var(--bg) ${so}%,transparent)!important;${noGlass}}`
        : `.topbar{background:color-mix(in srgb,var(--bg) ${p}%,transparent)!important;${glass}}`,
      `.composer-area{background:none!important}`,
      `.composer{background:color-mix(in srgb,var(--surface) ${p}%,transparent)!important;${glass}}`,
      hex(s.aiBubble) ? "" : `.assistant-bubble{background:color-mix(in srgb,var(--surface) ${Math.max(p, 60)}%,transparent)!important;padding:10px 16px!important;border-radius:18px!important;${glass}}`,
      `.login-card{background:color-mix(in srgb,var(--surface) ${Math.max(p, 40)}%,transparent)!important;${glass}}`,
      `@media(max-width:760px){.sidebar{background:var(--sidebar)!important}}`
    );
  }
  return out.join("\n");
}

// `background-image` cho màu đơn / gradient (kèm lớp phủ), hoặc "" nếu không có.
function cwxBgImage(raw, tone) {
  const s = { ...CWX_DEFAULTS, ...raw };
  const hex = (v, d) => (typeof v === "string" && CWX_HEX.test(v) ? v : d);
  const di = cwxDimInfo(s, tone);
  const dimLayer = cwxDimLayer(di.tone, di.dim);

  if (s.bgMode === "color") {
    const c = hex(s.bgColor, "#1f2937");
    return `${dimLayer},linear-gradient(${c},${c})`;
  }
  if (s.bgMode === "gradient") {
    const angle = cwxNum(s.bgAngle, 0, 360, 135);
    return `${dimLayer},linear-gradient(${angle}deg,${hex(s.bgColor, "#1f2937")},${hex(s.bgColor2, "#4f46e5")})`;
  }
  return "";
}

// Trả về `url("...")` hợp lệ cho chế độ ảnh, hoặc "" nếu link không hợp lệ.
function cwxBgUrl(raw) {
  const url = String((raw && raw.bgImage) || "").trim();
  if (!/^(https?:\/\/|data:image\/)/i.test(url)) return "";
  return `url("${url.replace(/["\\\n\r]/g, (c) => encodeURIComponent(c))}")`;
}

export {
  cwxAsset,
  CWX_KEY,
  CWX_USERGAL,
  CWX_PROFILES,
  CWX_CMD,
  CWX_META,
  CWX_DEFAULTS,
  CWX_HEX,
  CWX_GALLERY,
  cwxIsImg,
  CWX_THEME_ALIAS,
  cwxLoad,
  CWX_FIT_SIZE,
  cwxFitSize,
  cwxBgPos,
  cwxLum,
  cwxContrast,
  cwxNum,
  cwxThemeKey,
  cwxIsVideo,
  cwxImgDims,
  CWX_WEBFONTS,
  CWX_FX,
  CWX_PROFILE_SKIP,
  cwxMinutes,
  cwxSchedProfile,
  cwxEffective,
  cwxResolveTone,
  cwxDimInfo,
  cwxDimLayer,
  CWX_GREET_TOPICS,
  CWX_TOPIC_GROUPS,
  CWX_ICON_ORANGE,
  cwxIconSvg,
  cwxFillGreet,
  cwxJdFromDate,
  cwxDateFromJd,
  cwxNewMoon,
  cwxSunLongitude,
  cwxNewMoonDay,
  cwxSunLongDay,
  cwxLunarMonth11,
  cwxLeapOffset,
  cwxSolarToLunar,
  cwxLunarToSolar,
  CWX_TET_WINDOW,
  cwxTetCache,
  cwxTetSolar,
  cwxEaster,
  cwxCtxCache,
  cwxDayCtx,
  CWX_EVENTS,
  CWX_GREET_CTX,
  cwxCtxLines,
  CWX_BIRTHDAY,
  cwxOccasion,
  cwxGreeting,
  cwxRand,
  cwxStarShadow,
  cwxStarLayers,
  cwxShooting,
  cwxBlobs,
  cwxClouds,
  cwxPetals,
  cwxRain,
  cwxDust,
  cwxSparkles,
  cwxDim,
  CWX_THEMES,
  cwxThemeCSS,
  CWX_TINT,
  cwxMixHex,
  cwxPanelTint,
  CWX_TINT_W,
  cwxImgFilter,
  CWX_PALETTE,
  cwxCssString,
  cwxAccentColor,
  cwxBuildCSS,
  cwxBgImage,
  cwxBgUrl
};
