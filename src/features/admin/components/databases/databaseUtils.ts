import { UI_CONFIG } from "../../../../core/config/constants";
import type { DatabaseStatus } from "../../types/database";

export const statusStyles: Record<DatabaseStatus, string> = {
  RUNNING: "bg-emerald-50 text-emerald-700",
  STOPPED: "bg-slate-100 text-slate-600",
  CREATING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-700",
};

export const statusLabels: Record<DatabaseStatus, string> = {
  RUNNING: "Running",
  STOPPED: "Stopped",
  CREATING: "Creating",
  FAILED: "Failed",
};

export function getEngineMeta(engineName: string): {
  code: string;
  style: string;
} {
  const lower = engineName.toLowerCase();
  if (lower.includes("mysql")) {
    return { code: "MY", style: "bg-sky-50 text-sky-700" };
  }
  if (lower.includes("postgre")) {
    return { code: "PG", style: "bg-indigo-50 text-indigo-700" };
  }
  if (lower.includes("sql server") || lower.includes("mssql")) {
    return { code: "SQL", style: "bg-rose-50 text-rose-700" };
  }
  if (lower.includes("mongo")) {
    return { code: "MG", style: "bg-emerald-50 text-emerald-700" };
  }
  return {
    code: engineName.slice(0, 2).toUpperCase(),
    style: "bg-slate-100 text-slate-700",
  };
}

export function getUsageColor(percent: number | null): string {
  if (percent === null) return "text-slate-400";
  if (percent >= UI_CONFIG.USAGE_DANGER_PERCENT) return "text-red-600 font-semibold";
  if (percent >= UI_CONFIG.USAGE_WARN_PERCENT) return "text-amber-600 font-semibold";
  return "text-slate-700 font-medium";
}

export function formatPercent(percent: number | null): string {
  if (percent === null || Number.isNaN(percent)) return "—";
  return `${Number.isInteger(percent) ? percent : percent.toFixed(1)}%`;
}

export function formatNumber(val: number | null): string {
  if (val === null || val === undefined) return "0";
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}
