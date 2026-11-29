import { ps, asArray } from "../utils/powershell.js";
import type { Check } from "../types.js";

interface Listener { LocalAddress: string; LocalPort: number; Process: string | null; }

const RISKY: Record<string, string> = {
    21: "FTP",
    23: "Telnet",
    3389: "Escritorio remoto (RDP)",
    5900: "VNC",
};
const LOCAL_ONLY = ["127.0.0.1", "::1"];

export const portsCheck: Check = {
    name: "Puertos abiertos",
    async run() {
        const all = asArray(await ps<Listener | Listener[]>(
            "Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, @{Name='Process';Expression={(Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue).ProcessName}}"
        ));
        const exposed = all.filter((l) => !LOCAL_ONLY.includes(l.LocalAddress));
        const ports = [...new Set(exposed.map((l) => l.LocalPort))].sort((a, b) => a - b);

        const risky = new Map<number, string>();
        for (const l of exposed) {
            if (RISKY[l.LocalPort]) risky.set(l.LocalPort, `${l.LocalPort} ${RISKY[l.LocalPort]} (${l.Process ?? "?"})`);
        }

        if (risky.size > 0) {
            return { status: "warn", detail: `Puertos sensibles abiertos: ${[...risky.values()].join(", ")}.`, tip: "Si no los usas, desactiva ese servicio o bloquéalo en el firewall." };
        }
        return { status: "ok", detail: `${ports.length} puertos escuchando hacia la red: ${ports.join(", ") || "ninguno"}.` };
    },
};