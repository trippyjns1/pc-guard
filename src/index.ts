#!/usr/bin/env node
import type { Check, CheckResult } from "./types.js";
import { defenderCheck } from "./checks/defender.js";
import { firewallCheck } from "./checks/firewall.js";
import { uacCheck } from "./checks/uac.js";
import { portsCheck } from "./checks/ports.js";
import { startupCheck } from "./checks/startup.js";

const checks: Check[] = [defenderCheck, firewallCheck, uacCheck, portsCheck, startupCheck];

const COLORS = { ok: "\x1b[32m", warn: "\x1b[33m", fail: "\x1b[31m" };
const ICONS = { ok: "✔", warn: "!", fail: "✖" };
const RESET = "\x1b[0m";
const DIM = "\x1b[2m";

async function runCheck(check: Check): Promise<CheckResult> {
    try {
        return { name: check.name, ...(await check.run()) };
    } catch (err) {
        const msg = err instanceof Error ? err.message.split("\n")[0] : String(err);
        return { name: check.name, status: "warn", detail: "No se pudo revisar (prueba ejecutar como administrador).", tip: msg };
    }
}

function print(results: CheckResult[]): void {
    console.log("\n  pc-guard — revisión de seguridad\n");
    for (const r of results) {
        console.log(`  ${COLORS[r.status]}${ICONS[r.status]} ${r.name}${RESET}  ${r.detail}`);
        if (r.tip) console.log(`    ${DIM}→ ${r.tip}${RESET}`);
    }
    const ok = results.filter((r) => r.status === "ok").length;
    console.log(`\n  Puntaje: ${ok}/${results.length} en verde\n`);
}

async function main(): Promise<void> {
    if (process.platform !== "win32") {
        console.error("pc-guard por ahora solo funciona en Windows.");
        process.exit(1);
    }
    const results = await Promise.all(checks.map(runCheck));
    if (process.argv.includes("--json")) console.log(JSON.stringify(results, null, 2));
    else print(results);
    process.exitCode = results.some((r) => r.status === "fail") ? 1 : 0;
}

main();