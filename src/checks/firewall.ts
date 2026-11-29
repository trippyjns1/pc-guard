import { ps, asArray } from "../utils/powershell.js";
import type { Check } from "../types.js";

interface Profile { Name: string; Enabled: boolean; }

export const firewallCheck: Check = {
    name: "Firewall",
    async run() {
        const profiles = asArray(await ps<Profile | Profile[]>(
            "Get-NetFirewallProfile | Select-Object Name, @{Name='Enabled';Expression={$_.Enabled -eq 'True'}}"
        ));
        const off = profiles.filter((p) => !p.Enabled).map((p) => p.Name);
        if (off.length > 0) {
            return { status: "fail", detail: `Desactivado en: ${off.join(", ")}.`, tip: "Como admin: Set-NetFirewallProfile -All -Enabled True" };
        }
        return { status: "ok", detail: `Activo en: ${profiles.map((p) => p.Name).join(", ")}.` };
    },
}