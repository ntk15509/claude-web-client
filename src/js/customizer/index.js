// Điểm vào của phần tuỳ chỉnh giao diện: engine áp dụng lên trang, panel là bảng chỉnh bên phải.
import "../../css/customizer.css";
import { startEngine } from "./engine.js";
import { initPanel } from "./panel.js";
import { initSettingsMenu } from "./settings-menu.js";
import { store } from "./store.js";

export function initCustomizer(scope = "anonymous") {
    store.setScope(scope).catch((error) => {
        console.error("[customizer] Could not select the active settings scope:", error);
    });
    const engine = startEngine();
    const panel = initPanel(engine);
    initSettingsMenu(panel);
    return { engine, panel, setScope: (nextScope) => store.setScope(nextScope) };
}
