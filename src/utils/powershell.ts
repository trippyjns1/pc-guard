import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

export async function ps<T = unknown>(command: string): Promise<T | null> {
    const script = `$ErrorActionPreference='Stop'; ${command} | ConvertTo-Json -Depth 3 -Compress`;

    const  { stdout } = await run("powershell.exe", ["-NoProfile", "-Command", script], {
        windowsHide: true, maxBuffer: 10 * 1024 * 1024
    });
    const text = stdout.trim();
    return text ? (JSON.parse(text) as T) : null;
}

// PoweShell devuelve un objeto suelto si hay 1 resultado y un array si hay varios
export function asArray<T>(value: T | T[] | null): T[] {
    if (value === null) return [];
    return Array.isArray(value) ? value : [value];
}