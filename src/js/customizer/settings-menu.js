// Nút Cài đặt mở bảng chọn nhỏ; thêm mục mới vào ITEMS. Tên ở dòng tài khoản lấy từ "Tên của bạn".
import { PANEL_ICON } from "./panel-template.js";

export function initSettingsMenu(panel) {
    const ITEMS = [{ label: "Giao diện", icon: PANEL_ICON, run: (from) => panel.open(from) }];
    const menu = document.createElement("div");
    menu.className = "settings-menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;
    let opener = null;

    const close = (refocus) => {
        if (menu.hidden) return;
        menu.hidden = true;
        opener.setAttribute("aria-expanded", "false");
        if (refocus) opener.focus();
    };
    for (const item of ITEMS) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "menuitem");
        b.innerHTML = `${item.icon}<span>${item.label}</span>`;
        b.addEventListener("click", () => { close(); item.run(opener); });
        menu.append(b);
    }
    document.body.append(menu);

    document.addEventListener("click", (e) => {
        const trigger = e.target.closest("[data-settings]");
        if (!trigger) { if (!menu.contains(e.target)) close(); return; }
        const wasOpen = !menu.hidden && opener === trigger;
        close();
        if (wasOpen) return;
        opener = trigger;
        menu.hidden = false;
        const r = trigger.getBoundingClientRect();
        // Nút ở nửa dưới màn hình thì bảng bật lên trên.
        const top = r.top > innerHeight / 2 ? r.top - menu.offsetHeight - 6 : r.bottom + 6;
        menu.style.top = `${top}px`;
        menu.style.left = `${Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8))}px`;
        trigger.setAttribute("aria-expanded", "true");
        menu.querySelector("button").focus();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
    window.addEventListener("resize", () => close());

    const input = document.querySelector('#cwxPanel [data-key="greetName"]');
    const showName = () => {
        const name = input.value.trim() || "Người dùng";
        document.getElementById("accountName").textContent = name;
        document.getElementById("accountAvatar").textContent = [...name][0].toUpperCase();
    };
    input.addEventListener("input", showName);
    // Bảng nạp cài đặt đã lưu theo kiểu bất đồng bộ, nên đọc lại sau đó một nhịp.
    setTimeout(showName, 600);
}
