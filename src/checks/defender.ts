import { ps } from "../utils/powershell.js";
import type { Check } from "../types.js";

interface DefenderStatus {
    AntivirusEnabled: boolean;
    RealTimeProtectionEnabled: boolean;
    AntivirusSignatureAge: number;
}

export const defenderCheck: Check = {
    name: "Windows Defender",
    async run() {
        const s = await ps<DefenderStatus>(
            "Get-MpComputerStatus | Select-Object AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureAge"
        );
        if (!s?.AntivirusEnabled) {
            return { status: "fail", detail: "El antivirus está desactivado.", tip: "Actívalo en Seguridad de Windows > Protección antivirus." };
        }
        if (!s.RealTimeProtectionEnabled) {
            return { status: "fail", detail: "La protección en tiempo real está apagada.", tip: "Actívala en Seguridad de Windows > Protección antivirus." };
        }
        if (s.AntivirusSignatureAge > 3) {
            return { status: "warn", detail: `Firmas desactualizadas (${s.AntivirusSignatureAge} días).`, tip: "Ejecuta en PowerShell: Update-MpSignature" };
        }
        return { status: "ok", detail: "Antivirus y protección en tiempo real activos." };
    }
};