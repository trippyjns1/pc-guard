import { ps, asArray } from "../utils/powershell.js";
import type { Check } from "../types.js";

interface StartupItem { Name: string; Command: string; Location: string; }

const SUSPICIOUS = [/\\temp\\/i, /\\downloads\\/i, /-enc(odedcommand)?\s/i];

export const startupCheck: Check = {
    name: "Programas al inicio",
    async run() {
        const items = asArray(await ps<StartupItem | StartupItem[]>(
            "Get-CimInstance Win32_StartupCommand | Select-Object Name, Command, Location"
        ));
        const flagged = items.filter((i) => SUSPICIOUS.some((re) => re.test(i.Command ?? "")));

        if (flagged.length > 0) {
            return { status: "warn", detail: `Inicio sospechoso: ${flagged.map((i) => i.Name).join(", ")}.`, tip: "Revísalos en Administrador de tareas > Inicio y desactiva los que no reconozcas." };
        }
        return { status: "ok", detail: `${items.length} programas al inicio, ninguno sospechoso.` };
    },
};