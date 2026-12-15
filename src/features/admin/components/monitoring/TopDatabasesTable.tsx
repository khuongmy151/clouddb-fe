import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { UI_CONFIG } from "../../../../core/config/constants";
import { formatUsagePair } from "../../../../core/utils/formatStorage";
import type { TopDatabaseItem } from "../../api/monitoringApi";

export type MonitoringSortKey = "cpu" | "ram" | "storage";

export interface EngineOption {
  id: number;
  name: string;
}

interface TopDatabasesTableProps {
  databases: TopDatabaseItem[];
  dbTypes: EngineOption[];
  engineFilter: string;
  onEngineFilterChange: (value: string) => void;
  sortBy: MonitoringSortKey;
  onSortByChange: (value: MonitoringSortKey) => void;
  loading: boolean;
}

const SORT_OPTIONS: { label: string; value: MonitoringSortKey }[] = [
  { label: "CPU cao nhất", value: "cpu" },
  { label: "RAM cao nhất", value: "ram" },
  { label: "Ổ cứng cao nhất", value: "storage" },
];

function getEngineStyle(engineName: string): { label: string; className: string } {
  const normalized = engineName.trim().toLowerCase();
  if (normalized.includes("mysql")) {
    return { label: "MY", className: "bg-sky-50 text-sky-700" };
  }
  if (normalized.includes("postgre")) {
    return { label: "PG", className: "bg-indigo-50 text-indigo-700" };
  }
  if (normalized.includes("sql") || normalized.includes("mssql")) {
    return { label: "SQL", className: "bg-rose-50 text-rose-700" };
  }
  if (normalized.includes("mongo")) {
    return { label: "MG", className: "bg-emerald-50 text-emerald-700" };
  }
  return {
    label: engineName.slice(0, 2).toUpperCase(),
    className: "bg-slate-100 text-slate-700",
  };
}

function getUsageColor(value: number) {
  if (value >= UI_CONFIG.USAGE_DANGER_PERCENT) return "bg-red-500";
  if (value >= UI_CONFIG.USAGE_WARN_PERCENT) return "bg-amber-500";
  return "bg-blue-600";
}

function getUsageTextColor(value: number) {
  if (value >= UI_CONFIG.USAGE_DANGER_PERCENT) return "text-red-600";
  if (value >= UI_CONFIG.USAGE_WARN_PERCENT) return "text-amber-600";
  return "text-blue-700";
}

function ResourceBar({ value, detail }: { value: number; detail: string }) {
  return (
    <div className="min-w-[135px]">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className={`text-xs font-semibold ${getUsageTextColor(value)}`}>
          {Math.round(value)}%
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${getUsageColor(value)}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>

      <p className="mt-2 whitespace-nowrap text-[11px] text-slate-500">
        {detail}
      </p>
    </div>
  );
}

export default function TopDatabasesTable({
  databases,
  dbTypes,
  engineFilter,
  onEngineFilterChange,
  sortBy,
  onSortByChange,
  loading,
}: TopDatabasesTableProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="font-semibold text-slate-900">
            Database chiếm dụng tài nguyên nhiều nhất
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Theo dõi mức sử dụng so với hạn mức được cấp cho mỗi dịch vụ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="engineFilter" className="sr-only">
            Lọc theo hệ quản trị database
          </label>
          <select
            id="engineFilter"
            value={engineFilter}
            onChange={(event) => onEngineFilterChange(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-600 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">Tất cả hệ quản trị</option>
            {dbTypes.map((type) => (
              <option key={type.id} value={String(type.id)}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap gap-2">
          {SORT_OPTIONS.map((option) => {
            const active = sortBy === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onSortByChange(option.value)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  active
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-400">
          Sắp xếp giảm dần theo mức sử dụng
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] border-collapse text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:px-6">
                Database
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Người sở hữu
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                CPU
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                RAM
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Ổ cứng
              </th>
            </tr>
          </thead>

          <tbody>
            {loading && databases.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-sm text-slate-400"
                >
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin text-blue-600" />
                    Đang tải danh sách database...
                  </span>
                </td>
              </tr>
            ) : (
              databases.map((database) => {
                const engine = getEngineStyle(database.engineName);
                return (
                  <tr
                    key={database.id}
                    className="border-t border-slate-100 transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${engine.className}`}
                        >
                          {engine.label}
                        </div>
                        <div>
                          <Link
                            to={`/databases/${database.id}`}
                            className="whitespace-nowrap text-sm font-semibold text-slate-800 hover:text-blue-600"
                          >
                            {database.name}
                          </Link>
                          <p className="mt-1 text-xs text-slate-400">
                            {database.engineName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="whitespace-nowrap text-sm font-medium text-slate-700">
                        {database.ownerName}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">Chủ sở hữu</p>
                    </td>

                    <td className="px-5 py-4">
                      <ResourceBar
                        value={database.cpuPercent}
                        detail={`${database.cpuUsedCores.toFixed(2)} / ${database.cpuLimitCores} vCPU`}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <ResourceBar
                        value={database.ramPercent}
                        detail={formatUsagePair(
                          database.ramUsedMb / 1024,
                          database.ramLimitMb / 1024
                        )}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <ResourceBar
                        value={database.storagePercent}
                        detail={formatUsagePair(
                          database.storageUsedGb,
                          database.storageLimitGb
                        )}
                      />
                    </td>
                  </tr>
                );
              })
            )}

            {!loading && databases.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-sm text-slate-400"
                >
                  Không có database phù hợp với bộ lọc.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
