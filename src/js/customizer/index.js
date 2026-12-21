// Điểm vào của phần tuỳ chỉnh giao diện: engine áp dụng lên trang, panel là bảng chỉnh bên phải.
import "../../css/customizer.css";
import { startEngine } from "./engine.js";
import { initPanel } from "./panel.js";
import { initSettingsMenu } from "./settings-menu.js";

export function initCustomizer() {
    const engine = startEngine();
    const panel = initPanel();
    initSettingsMenu(panel);
    return { engine, panel };
}
