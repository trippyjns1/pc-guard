export type Status = "ok" | "warn" | "fail";

export interface CheckResult {
    name: string;
    status: Status;
    detail: string;
    tip?: string;
}

export interface Check {
    name: string;
    run: () => Promise<Omit<CheckResult, "name">>;
}