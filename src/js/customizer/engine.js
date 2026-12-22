// Áp dụng tuỳ chỉnh lên trang: nền (chủ đề động, màu, ảnh, video), hiệu ứng, lời chào, font, tab trình duyệt.
// Chuyển từ content.js của extension; chỉ thay phần giao tiếp với chrome.* bằng store.js.
import {
  CWX_KEY, CWX_USERGAL, CWX_PROFILES, CWX_META,
  CWX_THEMES, CWX_FX, CWX_WEBFONTS, CWX_GREET_TOPICS,
  cwxLoad, cwxIsImg, cwxIsVideo, cwxNum, cwxThemeKey, cwxBgPos, cwxFitSize, cwxImgDims,
  cwxResolveTone, cwxDimInfo, cwxDimLayer, cwxEffective, cwxSchedProfile, cwxGreeting, cwxIconSvg,
  cwxBuildCSS, cwxPanelTint, cwxBgImage, cwxBgUrl, cwxImgFilter
} from "./data.js";
import { store } from "./store.js";

export function startEngine() {
  const STYLE_ID = "cwx-style";
  const GREET_ID = "cwx-greet";
  const FONT_ID = "cwx-font"; // font có đủ dấu tiếng Việt cho lời chào
  const BG_ID = "cwx-bg";       // nền toàn màn hình: chủ đề động, màu, hoặc bản mờ của ảnh
  const FRAME_ID = "cwx-frame"; // khung chứa ảnh nét
  const FX_ID = "cwx-fx";       // hiệu ứng phủ lên nền (tuyết, cánh hoa...)
  const WF_ID = "cwx-webfonts"; // font web đã chọn
  const FIXED = "position:fixed;pointer-events:none;";
  let settings = cwxLoad();    // cài đặt thực tế (đã chồng hồ sơ theo giờ và ảnh slideshow)
  let raw = null;              // cài đặt đã lưu
  let appThemePreference = "";
  let profiles = [];
  let userGal = [];
  let slide = { id: "", src: "", manual: false }; // ảnh slideshow đang dùng (không lưu)
  let slideAt = 0;
  let sliding = false;
  let lastSched = "";
  let nat = { url: "", w: 0, h: 0 };    // kích thước gốc của ảnh đang dùng
  let meas = { url: "", lum: null, rgb: "" }; // độ sáng (0..1) và màu trung bình của ảnh, rỗng nếu không đọc được
  let ro = null;
  let watched = [];
  let queued = false;
  let lastGreet = "";
  let greetPick = Math.random(); // số 0..1 chọn câu chào ngẫu nhiên, giữ nguyên cho tới khi mở cuộc trò chuyện mới
  let wasEmpty = false;
  let lastMeta = "";

  function ensure(tag, id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement(tag);
      el.id = id;
      document.documentElement.appendChild(el);
    }
    return el;
  }

  function removeLayers() {
    document.getElementById(BG_ID)?.remove();
    document.getElementById(FRAME_ID)?.remove();
    if (ro) ro.disconnect();
    watched = [];
  }

  function remove() {
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(GREET_ID)?.remove();
    document.getElementById(FONT_ID)?.remove();
    document.getElementById(WF_ID)?.remove();
    document.getElementById(FX_ID)?.remove();
    removeLayers();
  }

  function clearTheme(bg) {
    if (bg.dataset.theme) {
      bg.innerHTML = "";
      delete bg.dataset.theme;
    }
  }

  const imgSrc = () => String(settings.bgImage || "").trim();
  const curLum = () => (meas.url === imgSrc() ? meas.lum : null);
  const curRgb = () => (meas.url === imgSrc() ? meas.rgb : "");
  const curTone = () => cwxResolveTone(settings, curLum());
  // Giao diện sáng/tối của chính app (nút trăng/mặt trời), dùng khi nền không ép tông.
  const appTone = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

  function applyAppTheme() {
    if (!appThemePreference) return;
    const root = document.documentElement;
    if (root.dataset.theme === appThemePreference) return;
    root.dataset.theme = appThemePreference;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = appThemePreference === "dark" ? "#1b1c20" : "#f7f7f8";
  }

  // Đọc kích thước gốc và độ sáng trung bình. Ảnh từ site không bật CORS vẫn hiển thị
  // được làm nền nhưng không đọc được pixel, khi đó độ sáng là null.
  function probe(src, cb) {
    const img = new Image();
    if (!src.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => {
      let lum = null, rgb = "";
      try {
        const c = document.createElement("canvas");
        c.width = c.height = 32;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(img, 0, 0, 32, 32);
        const d = x.getImageData(0, 0, 32, 32).data;
        let sum = 0, r = 0, g = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) {
          sum += (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
          r += d[i]; g += d[i + 1]; b += d[i + 2];
        }
        const n = d.length / 4;
        lum = sum / n / 255;
        rgb = "#" + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("");
      } catch (e) { /* canvas bị chặn */ }
      cb(img.naturalWidth, img.naturalHeight, lum, rgb);
    };
    img.onerror = () => {
      const p = new Image();
      p.onload = () => cb(p.naturalWidth, p.naturalHeight, null, "");
      p.onerror = () => cb(0, 0, null, "");
      p.src = src;
    };
    img.src = src;
  }

  function probeCurrent() {
    const src = imgSrc();
    if (meas.url === src) return;
    meas = { url: src, lum: null, rgb: "" };
    nat = { url: src, w: 0, h: 0 };
    probe(src, (w, h, lum, rgb) => {
      if (imgSrc() !== src || !cwxIsImg(settings)) return;
      meas.lum = lum;
      meas.rgb = rgb;
      nat = { url: src, w, h };
      apply(); // tông có thể đổi sau khi đo xong
    });
  }

  // Kích thước ảnh nét (px) theo cách đặt, nhân thêm mức thu phóng.
  function computeSize(fw, fh) {
    const d = cwxImgDims(settings, nat, fw, fh);
    if (!d) return settings.bgFit === "stretch" ? "100% 100%" : cwxFitSize(settings.bgFit) || "cover";
    return `${d.w}px ${d.h}px`;
  }

  // Vùng đặt ảnh: toàn cửa sổ, hoặc .main-panel trừ thanh tên (.topbar).
  function layout() {
    queued = false;
    applyTab();
    placeGreeting();
    const frame = document.getElementById(FRAME_ID);
    if (!frame) return;
    const inner = frame.firstElementChild;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let l = 0, t = 0, r = 0, b = 0;

    if (settings.bgScope !== "full") {
      const panel = document.querySelector(".main-panel");
      const top = document.querySelector(".topbar");
      watch([panel, top]);
      if (panel) {
        const pr = panel.getBoundingClientRect();
        if (pr.width > 0 && pr.height > 0) {
          l = pr.left; t = pr.top; r = vw - pr.right; b = vh - pr.bottom;
        }
      }
      if (top) {
        const tr = top.getBoundingClientRect();
        if (tr.height > 0 && tr.bottom > t && tr.bottom < vh) t = tr.bottom;
      }
      l = Math.max(0, l); t = Math.max(0, t); r = Math.max(0, r); b = Math.max(0, b);
    }
    frame.style.inset = `${t}px ${r}px ${b}px ${l}px`;

    const fw = Math.max(1, vw - l - r);
    const fh = Math.max(1, vh - t - b);
    if (inner) inner.style.backgroundSize = `100% 100%,${computeSize(fw, fh)}`;
  }


  // ---------- Lời chào ----------
  // Phần tử riêng, đặt giữa vùng cuộn của khung chat, chỉ hiện khi chưa có tin nhắn.
  let greetBox = "";
  let greetRO = null;
  let greetWatched = null;

  function chatIsEmpty() {
    const shell = document.getElementById("appShell");
    if (shell && shell.hidden) return false;
    const list = document.getElementById("messageList") || document.querySelector(".message-list");
    return !!list && !list.querySelector(".message");
  }

  function renderGreeting() {
    let el = document.getElementById(GREET_ID);
    if (!settings.enabled || !settings.greetOn) {
      el?.remove();
      return;
    }
    if (!el) {
      el = ensure("div", GREET_ID);
      el.innerHTML = '<span class="gi" aria-hidden="true">' + cwxIconSvg() + '</span><span class="gt"></span>';
      greetBox = "";
    }
    // Font web có đủ dấu tiếng Việt (nếu máy chưa cài), tải một lần.
    if (!document.getElementById(FONT_ID)) {
      const f = document.createElement("link");
      f.id = FONT_ID;
      f.rel = "stylesheet";
      f.href = "https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400&display=swap";
      f.onload = () => { if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitGreeting); };
      document.documentElement.appendChild(f);
    }
    el.lang = settings.greetLang === "en" ? "en" : "vi";
    setGreetText();
    el.classList.toggle("noicon", !settings.greetIcon);
    placeGreeting();
    fitGreeting();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitGreeting);
  }

  // Thu khung chữ vừa khít dòng dài nhất. Nếu không, khung chữ luôn rộng tối đa 720px
  // và biểu tượng bị đẩy ra xa mép chữ (nhất là khi chữ ngắt dòng cân bằng).
  function fitGreeting() {
    const el = document.getElementById(GREET_ID);
    if (!el || el.hidden) return;
    const t = el.querySelector(".gt");
    if (!t || !t.firstChild) return;
    t.style.width = "";
    const rg = document.createRange();
    rg.selectNodeContents(t);
    const w = Math.ceil(rg.getBoundingClientRect().width);
    if (w > 0) t.style.width = (w + 4) + "px";
  }

  function setGreetText() {
    const t = document.querySelector("#" + GREET_ID + " .gt");
    if (!t) return;
    const text = cwxGreeting(settings, null, greetPick);
    const sig = settings.greetAnim + "|" + text;
    if (t.dataset.sig === sig) return;
    t.dataset.sig = sig;
    t.textContent = "";
    if (settings.greetAnim === "words") {
      const words = text.split(" ");
      words.forEach((w, i) => {
        const sp = document.createElement("span");
        sp.className = "w";
        sp.style.animationDelay = (i * 0.07).toFixed(2) + "s";
        sp.textContent = w;
        t.appendChild(sp);
        if (i < words.length - 1) t.appendChild(document.createTextNode(" "));
      });
    } else t.textContent = text;
    fitGreeting();
  }

  // Đổi sang câu chào khác (khác câu đang hiện).
  function rollGreeting() {
    const prev = cwxGreeting(settings, null, greetPick);
    for (let i = 0; i < 6; i++) {
      greetPick = Math.random();
      if (cwxGreeting(settings, null, greetPick) !== prev) break;
    }
    lastGreet = cwxGreeting(settings, null, greetPick);
    setGreetText();
  }

  function placeGreeting() {
    const el = document.getElementById(GREET_ID);
    if (!el) return;
    const scroll = document.querySelector(".chat-scroll");
    if (scroll && scroll !== greetWatched) {
      greetWatched = scroll;
      if (!greetRO) greetRO = new ResizeObserver(schedule);
      greetRO.disconnect();
      greetRO.observe(scroll); // sidebar thu gọn / đổi cỡ cửa sổ đều làm khung chat đổi kích thước
    }
    const empty = chatIsEmpty();
    // Mỗi lần mở cuộc trò chuyện trống mới thì chọn lại một câu chào.
    if (empty && !wasEmpty && settings.greetMode === "random") rollGreeting();
    if (empty && !wasEmpty && settings.slideOn && settings.slideEvery === "chat" && cwxIsImg(settings) && Date.now() - slideAt > 3000) slideNext(false);
    wasEmpty = empty;
    const show = empty && !!scroll;
    let box = "hide";
    if (show) {
      const r = scroll.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) box = `${Math.round(r.left)}|${Math.round(r.top)}|${Math.round(r.width)}|${Math.round(r.height)}`;
    }
    if (box === greetBox) return; // không ghi lại khi không đổi, tránh kích hoạt MutationObserver
    greetBox = box;
    if (box === "hide") {
      el.hidden = true;
      return;
    }
    const [l, t, w, h] = box.split("|");
    el.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
    el.hidden = false;
    fitGreeting();
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(layout);
  }

  function watch(els) {
    els = els.filter(Boolean);
    if (els.length === watched.length && els.every((e, i) => e === watched[i])) return;
    watched = els;
    if (!ro) ro = new ResizeObserver(schedule);
    ro.disconnect();
    els.forEach((e) => ro.observe(e));
  }

  function applyImage(url, tone) {
    const di = cwxDimInfo(settings, tone);
    const dimL = cwxDimLayer(di.tone, di.dim);
    const outer = cwxNum(settings.outerBlur, 0, 80, 40);
    const inBlur = cwxNum(settings.bgBlur, 0, 40, 0);
    const adj = cwxImgFilter(settings);
    const filt = (blur) => [adj, blur ? `blur(${blur}px)` : ""].filter(Boolean).join(" ") || "none";

    // Lớp dưới: bản mờ của ảnh, lấp chỗ trống và lộ ra qua sidebar/thanh tên.
    const bg = ensure("div", BG_ID);
    clearTheme(bg);
    bg.style.cssText = [
      FIXED, "inset:0", "z-index:-3",
      "background-size:100% 100%,cover", "background-position:0 0,center", "background-repeat:no-repeat",
      `background-image:${dimL},${url}`,
      `filter:${filt(outer)}`,
      outer ? "transform:scale(1.2)" : "transform:none"
    ].join(";");

    // Lớp trên: ảnh nét đặt theo kiểu, vị trí và mức thu phóng đã chọn.
    const frame = ensure("div", FRAME_ID);
    frame.style.cssText = `${FIXED}z-index:-2;overflow:hidden`;
    let inner = frame.firstElementChild;
    if (inner && inner.querySelector("video")) { frame.innerHTML = ""; inner = null; } // đang chuyển từ video sang ảnh
    if (!inner) {
      inner = document.createElement("div");
      frame.appendChild(inner);
    }
    inner.style.cssText = [
      "position:absolute", "inset:0",
      `background-position:0 0,${cwxBgPos(settings)}`, "background-repeat:no-repeat",
      `background-image:${dimL},${url}`,
      `filter:${filt(inBlur)}`,
      inBlur ? "transform:scale(1.06)" : "transform:none"
    ].join(";");
    setPar();
    layout();
  }

  // Nền video (mp4, webm): phát lặp, tắt tiếng. Dừng khi bật "giảm chuyển động".
  function applyVideo(tone) {
    const src = imgSrc();
    const di = cwxDimInfo(settings, tone);
    const dimL = cwxDimLayer(di.tone, di.dim);
    const bg = ensure("div", BG_ID);
    clearTheme(bg);
    bg.style.cssText = [FIXED, "inset:0", "z-index:-3", "background:#000"].join(";");
    const frame = ensure("div", FRAME_ID);
    frame.style.cssText = `${FIXED}z-index:-2;overflow:hidden`;
    let v = frame.querySelector("video");
    if (!v || v.dataset.src !== src) {
      frame.innerHTML = "";
      const inner = document.createElement("div");
      inner.style.cssText = "position:absolute;inset:0;overflow:hidden";
      v = document.createElement("video");
      v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute("muted", "");
      v.dataset.src = src;
      v.src = src;
      v.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      const dim = document.createElement("div");
      dim.className = "cwx-vdim";
      dim.style.cssText = "position:absolute;inset:0";
      inner.append(v, dim);
      frame.appendChild(inner);
    }
    const z = cwxNum(settings.bgZoom, 50, 300, 100) / 100;
    v.style.objectFit = settings.bgFit === "contain" || settings.bgFit === "height" || settings.bgFit === "width" ? "contain" : settings.bgFit === "stretch" ? "fill" : "cover";
    v.style.objectPosition = cwxBgPos(settings);
    v.style.transform = z !== 1 ? `scale(${z})` : "none";
    v.style.filter = cwxImgFilter(settings) || "none";
    frame.querySelector(".cwx-vdim").style.background = dimL;
    if (settings.noAnim || reduced()) v.pause();
    else { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
    setPar();
    layout();
  }

  const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Hiệu ứng phủ lên nền.
  function applyFx() {
    const key = settings.fxMode;
    const on = settings.enabled && settings.bgMode !== "none" && CWX_FX[key] && !settings.noAnim;
    if (!on) {
      document.getElementById(FX_ID)?.remove();
      return;
    }
    const el = ensure("div", FX_ID);
    el.style.cssText = FIXED + "inset:0;z-index:-1;overflow:hidden";
    if (el.dataset.fx !== key) {
      el.innerHTML = CWX_FX[key].html();
      el.dataset.fx = key;
    }
  }

  // Font web (Google Fonts) cho chữ chung và lời chào.
  function applyWebFonts() {
    const keys = [...new Set([settings.fontWeb, settings.greetFont].filter((k) => CWX_WEBFONTS[k]))];
    let el = document.getElementById(WF_ID);
    if (!settings.enabled || !keys.length) {
      el?.remove();
      return;
    }
    const href = "https://fonts.googleapis.com/css2?" + keys.map((k) => "family=" + CWX_WEBFONTS[k].q).join("&") + "&display=swap";
    if (!el) {
      el = document.createElement("link");
      el.id = WF_ID;
      el.rel = "stylesheet";
      el.onload = () => { if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitGreeting); };
      document.documentElement.appendChild(el);
    }
    if (el.getAttribute("href") !== href) el.setAttribute("href", href);
  }

  // Tiêu đề tab và favicon.
  let tabOrig = { title: null, href: null };
  let tabTitleSet = false, tabIconSet = false, titleObs = null;
  const iconHref = (e) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.88em' font-size='92'>${e}</text></svg>`);

  function applyTab() {
    if (!document.head) return;
    if (tabOrig.title === null && !tabTitleSet && document.title) tabOrig.title = document.title;
    if (settings.enabled && settings.tabTitle) {
      if (document.title !== settings.tabTitle) document.title = settings.tabTitle;
      tabTitleSet = true;
      const t = document.querySelector("title");
      if (t && !titleObs) {
        titleObs = new MutationObserver(() => {
          if (settings.enabled && settings.tabTitle && document.title !== settings.tabTitle) document.title = settings.tabTitle;
        });
        titleObs.observe(t, { childList: true, characterData: true, subtree: true });
      }
    } else if (tabTitleSet) {
      if (tabOrig.title !== null) document.title = tabOrig.title;
      tabTitleSet = false;
    }
    let link = document.querySelector('link[rel~="icon"]');
    if (settings.enabled && settings.tabIcon) {
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      if (!tabIconSet) tabOrig.href = link.getAttribute("href") || "";
      const h = iconHref(settings.tabIcon);
      if (link.getAttribute("href") !== h) link.setAttribute("href", h);
      tabIconSet = true;
    } else if (tabIconSet && link) {
      if (tabOrig.href) link.setAttribute("href", tabOrig.href);
      else link.remove();
      tabIconSet = false;
    }
  }

  // Ảnh nền dịch nhẹ theo con trỏ chuột.
  const par = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
  function setPar() {
    const frame = document.getElementById(FRAME_ID);
    const inner = frame && frame.firstElementChild;
    if (!inner) return;
    const base = cwxNum(settings.bgBlur, 0, 40, 0) ? 1.06 : 1;
    if (!settings.parallax || settings.noAnim || reduced()) {
      inner.style.transform = base > 1 ? `scale(${base})` : "none";
      return;
    }
    inner.style.transform = `translate3d(${(-par.x * 28).toFixed(1)}px,${(-par.y * 28).toFixed(1)}px,0) scale(${Math.max(base, 1.05)})`;
  }
  function stepPar() {
    par.raf = 0;
    par.x += (par.tx - par.x) * 0.1;
    par.y += (par.ty - par.y) * 0.1;
    setPar();
    if (Math.abs(par.tx - par.x) > 0.002 || Math.abs(par.ty - par.y) > 0.002) par.raf = requestAnimationFrame(stepPar);
  }
  document.addEventListener("mousemove", (e) => {
    if (!settings.enabled || !settings.parallax) return;
    par.tx = e.clientX / window.innerWidth - 0.5;
    par.ty = e.clientY / window.innerHeight - 0.5;
    if (!par.raf) par.raf = requestAnimationFrame(stepPar);
  }, { passive: true });

  // ---------- Cài đặt thực tế, slideshow, hồ sơ theo giờ ----------
  function recompute() {
    const now = new Date();
    settings = cwxEffective(raw, profiles, now);
    const p = cwxSchedProfile(raw, profiles, now);
    const profileTheme = p && p.data && p.data.appTheme;
    appThemePreference = profileTheme === "light" || profileTheme === "dark"
      ? profileTheme
      : raw && (raw.appTheme === "light" || raw.appTheme === "dark") ? raw.appTheme : settings.appTheme;
    lastSched = p ? p.id : "";
    if (slide.src && (settings.slideOn || slide.manual) && cwxIsImg(settings)) {
      settings.bgImage = slide.src;
      const t = settings.galTopics[slide.id];
      if (settings.greetLink && t && (t === "all" || t === "mine" || CWX_GREET_TOPICS[t])) {
        settings.greetTopic = t;
        settings.greetMode = "random";
      }
    }
  }

  // Chọn ngẫu nhiên một ảnh khác trong thư viện ảnh người dùng.
  async function slideNext(manual) {
    if (sliding) return;
    sliding = true;
    try {
      const list = [];
      for (const u of userGal) if (u && u.src && !cwxIsVideo(u.src)) list.push({ id: "u:" + u.id, src: u.src });
      const pool = list.filter((x) => x.id !== slide.id);
      const arr = pool.length ? pool : list;
      const pick = arr[Math.floor(Math.random() * arr.length)];
      if (!pick) return;
      const src = pick.src;
      slide = { id: pick.id, src, manual: !!manual };
      slideAt = Date.now();
      greetPick = Math.random();
      recompute();
      apply();
    } catch (e) { /* bỏ qua */ } finally {
      sliding = false;
    }
  }

  function applyTheme(tone) {
    document.getElementById(FRAME_ID)?.remove();
    const key = cwxThemeKey(settings);
    const th = CWX_THEMES[key];
    const di = cwxDimInfo(settings, tone);
    const bg = ensure("div", BG_ID);
    bg.style.cssText = [
      FIXED, "inset:0", "z-index:-3", "overflow:hidden",
      `background:${th.base}`, `--dim:${di.dim}`, `--dimc:${di.tone === "light" ? "#fff" : "#000"}`
    ].join(";");
    if (bg.dataset.theme !== key) {
      bg.innerHTML = th.html(); // chỉ dựng lại khi đổi chủ đề, để animation không bị giật
      bg.dataset.theme = key;
    }
  }

  function applySimple(image) {
    document.getElementById(FRAME_ID)?.remove();
    const bg = ensure("div", BG_ID);
    clearTheme(bg);
    bg.style.cssText = [
      FIXED, "inset:0", "z-index:-3",
      "background-size:cover", "background-position:center", "background-repeat:no-repeat",
      `background-image:${image}`
    ].join(";");
  }

  // Ghi tông đang dùng để popup hiển thị.
  function publishMeta(tone) {
    const lum = curLum();
    const key = `${settings.bgMode}|${tone}|${lum}|${appTone()}`;
    if (key === lastMeta) return;
    lastMeta = key;
    store.set({ [CWX_META]: { tone, lum, mode: settings.bgMode, appTone: appTone() } }, { persist: false });
  }

  function apply() {
    applyAppTheme();
    if (!settings.enabled) {
      remove();
      document.documentElement.dataset.cwxUi = appTone();
      applyTab();
      publishMeta(null);
      return;
    }
    const tone = curTone();
    document.documentElement.dataset.cwxUi = tone || appTone(); // bảng tuỳ chỉnh có bảng màu riêng, theo tông đang hiển thị
    ensure("style", STYLE_ID).textContent = cwxBuildCSS(settings, tone, cwxPanelTint(settings, tone, curRgb()), appTone());
    lastGreet = cwxGreeting(settings, null, greetPick);
    renderGreeting();

    if (settings.bgMode === "theme") applyTheme(tone);
    else if (cwxIsImg(settings)) {
      const url = cwxBgUrl(settings);
      if (url) {
        if (cwxIsVideo(settings.bgImage)) applyVideo(tone);
        else {
          probeCurrent();
          applyImage(url, tone);
        }
      } else removeLayers();
    } else {
      const image = settings.bgMode === "none" ? "" : cwxBgImage(settings, tone);
      if (image) applySimple(image);
      else removeLayers();
    }
    applyFx();
    applyWebFonts();
    applyTab();
    publishMeta(tone);
  }

  // Bố cục có thể đổi khi app render lại, thu gọn sidebar, đổi kích thước cửa sổ...
  window.addEventListener("resize", schedule);
  const ours = (n) => {
    const el = n.nodeType === 1 ? n : n.parentElement;
    return !!el && !!el.closest("#cwx-bg,#cwx-frame,#cwx-fx,#cwx-greet,#cwx-style,#cwx-font,#cwx-webfonts,#cwxPanel");
  };
  new MutationObserver((list) => {
    if (list.every((m) => ours(m.target))) return;
    schedule();
  }).observe(document.documentElement, { childList: true, subtree: true });

  // Màu nhấn đổi theo nút sáng/tối của app (thuộc tính data-theme trên <html>).
  new MutationObserver(() => {
    if (settings.enabled) apply();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  store.get([CWX_KEY, CWX_PROFILES, CWX_USERGAL]).then((res) => {
    raw = res[CWX_KEY] || null;
    profiles = Array.isArray(res[CWX_PROFILES]) ? res[CWX_PROFILES] : [];
    userGal = Array.isArray(res[CWX_USERGAL]) ? res[CWX_USERGAL] : [];
    recompute();
    apply();
    if (settings.slideOn && cwxIsImg(settings)) slideNext(false);
  }).catch((error) => {
    console.error("[customizer] Could not initialize the preview engine:", error);
  });

  store.onChanged((changes) => {
    if (changes[CWX_USERGAL]) userGal = Array.isArray(changes[CWX_USERGAL].newValue) ? changes[CWX_USERGAL].newValue : [];
    if (!changes[CWX_KEY] && !changes[CWX_PROFILES]) return;
    const old = settings;
    if (changes[CWX_PROFILES]) profiles = Array.isArray(changes[CWX_PROFILES].newValue) ? changes[CWX_PROFILES].newValue : [];
    if (changes[CWX_KEY]) {
      const prev = raw || {};
      raw = changes[CWX_KEY].newValue || null;
      const nw = raw || {};
      // Người dùng đổi ảnh / chế độ nền trong popup thì bỏ ảnh slideshow đang phủ lên.
      if (prev.bgImage !== nw.bgImage || prev.bgMode !== nw.bgMode || prev.bgGallery !== nw.bgGallery) slide = { id: "", src: "", manual: false };
    }
    recompute();
    if (old.greetNonce !== settings.greetNonce) greetPick = settings.greetNonce; // bấm "Câu khác" trong popup
    else if (old.greetMode !== settings.greetMode || old.greetTopic !== settings.greetTopic || old.greetLang !== settings.greetLang) greetPick = Math.random();
    apply();
    if (!old.slideOn && settings.slideOn && cwxIsImg(settings)) slideNext(false);
  });

  // Mỗi phút: đổi hồ sơ theo giờ, đổi câu chào theo buổi, xoay ảnh theo chu kỳ.
  setInterval(() => {
    if (!settings.enabled && !(raw && raw.schedOn)) return;
    const p = cwxSchedProfile(raw, profiles, new Date());
    if ((p ? p.id : "") !== lastSched) {
      recompute();
      apply();
      return;
    }
    if (settings.enabled && settings.greetOn && cwxGreeting(settings, null, greetPick) !== lastGreet) apply();
  }, 60000);
  setInterval(() => {
    if (!settings.enabled || !settings.slideOn || !cwxIsImg(settings) || !/^\d+$/.test(settings.slideEvery)) return;
    if (Date.now() - slideAt >= Number(settings.slideEvery) * 60000) slideNext(false);
  }, 30000);

  // Phím tắt, thay cho chrome.commands của extension: Alt+Shift+T bật / tắt, Alt+Shift+N đổi ảnh nền.
  function toggleEnabled() {
    document.dispatchEvent(new Event("cwx:toggle-enabled"));
  }

  document.addEventListener("keydown", (e) => {
    if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.code === "KeyT") {
      e.preventDefault();
      toggleEnabled();
    } else if (e.code === "KeyN") {
      e.preventDefault();
      if (settings.enabled && cwxIsImg(settings)) slideNext(true);
    }
  });

  return {
    toggleEnabled,
    nextBackground: () => { if (settings.enabled && cwxIsImg(settings)) slideNext(true); },
    async setAppTheme(theme) {
      if (theme !== "light" && theme !== "dark") {
        throw new TypeError("App theme must be light or dark.");
      }
      const saved = await store.get(CWX_KEY);
      const current = saved[CWX_KEY];
      const settingsToSave = current && typeof current === "object" && !Array.isArray(current)
        ? current
        : {};
      await store.set({ [CWX_KEY]: { ...settingsToSave, appTheme: theme } });
    },
    preview(draft, draftGallery = [], draftProfiles = []) {
      raw = structuredClone(draft);
      settings = cwxLoad(draft);
      userGal = Array.isArray(draftGallery) ? draftGallery : [];
      profiles = Array.isArray(draftProfiles) ? draftProfiles : [];
      slide = { id: "", src: "", manual: false };
      recompute();
      apply();
    }
  };
}
