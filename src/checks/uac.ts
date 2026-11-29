import { ps } from "../utils/powershell.js";
import type { Check } from "../types.js";

export const uacCheck: Check = {
    name: "Control de cuentas (UAC)",
    async run() {
        const value = await ps<number>(
            "Get-ItemPropertyValue -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System' -Name EnableLUA"
        );
        if (value !== 1) {
            return { status: "fail", detail: "UAC está desactivado.", tip: "Actívalo en Panel de control > Cuentas de usuario > Cambiar configuración de UAC." };
        }
        return { status: "ok", detail: "UAC activado." };
    }
}
