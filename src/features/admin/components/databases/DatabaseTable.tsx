import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type {
  AdminDatabaseItem,
  AdminDatabaseSortField,
  SortDirection,
} from "../../types/database";
import { formatDateTime } from "../../../../core/utils/date";
import {
  formatLimitFromGb,
  formatUsagePair,
} from "../../../../core/utils/formatStorage";
import {
  formatNumber,
  formatPercent,
  getEngineMeta,
  getUsageColor,
  statusLabels,
  statusStyles,
} from "./databaseUtils";

interface DatabaseTableProps {
  databases: AdminDatabaseItem[];
  loading: boolean;
  sortBy: AdminDatabaseSortField;
  sortDir: SortDirection;
  onSort: (field: AdminDatabaseSortField) => void;
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export default function DatabaseTable({
  databases,
  loading,
  sortBy,
  sortDir,
  onSort,
  page,
  totalPages,
  onPageChange,
}: DatabaseTableProps) {
  const renderSortIcon = (field: AdminDatabaseSortField) => {
    if (sortBy !== field) {
      return <ArrowUpDown size={13} className="text-slate-300" />;
    }
    return sortDir === "desc" ? (
      <ArrowDown size={13} className="text-blue-600" />
    ) : (
      <ArrowUp size={13} className="text-blue-600" />
    );
  };

  const renderRamDetail = (db: AdminDatabaseItem) => {
    if (db.ramUsage !== null && db.ramLimit !== null) {
      const usedRamGb = (db.ramUsage / 100) * db.ramLimit;
      return formatUsagePair(usedRamGb, db.ramLimit);
    }
    return formatLimitFromGb(db.ramLimit);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Database
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Chủ sở hữu
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Trạng thái
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <button
                  type="button"
                  onClick={() => onSort("cpuUsage")}
                  className={`inline-flex items-center gap-1 uppercase transition hover:text-slate-900 ${
                    sortBy === "cpuUsage" ? "text-blue-600" : ""
                  }`}
                >
                  CPU {renderSortIcon("cpuUsage")}
                </button>
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <button
                  type="button"
                  onClick={() => onSort("ramUsage")}
                  className={`inline-flex items-center gap-1 uppercase transition hover:text-slate-900 ${
                    sortBy === "ramUsage" ? "text-blue-600" : ""
                  }`}
                >
                  RAM {renderSortIcon("ramUsage")}
                </button>
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <button
                  type="button"
                  onClick={() => onSort("storageUsage")}
                  className={`inline-flex items-center gap-1 uppercase transition hover:text-slate-900 ${
                    sortBy === "storageUsage" ? "text-blue-600" : ""
                  }`}
                >
                  Storage {renderSortIcon("storageUsage")}
                </button>
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <button
                  type="button"
                  onClick={() => onSort("createdAt")}
                  className={`inline-flex items-center gap-1 uppercase transition hover:text-slate-900 ${
                    sortBy === "createdAt" ? "text-blue-600" : ""
                  }`}
                >
                  Ngày tạo {renderSortIcon("createdAt")}
                </button>
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-16 text-center text-sm text-slate-400"
                >
                  Đang tải danh sách database...
                </td>
              </tr>
            ) : databases.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-16 text-center text-sm text-slate-400"
                >
                  Không tìm thấy database phù hợp
                </td>
              </tr>
            ) : (
              databases.map((db) => {
                const engineMeta = getEngineMeta(db.engineName);
                return (
                  <tr
                    key={db.id}
                    className="border-t border-slate-100 transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${engineMeta.style}`}
                        >
                          {engineMeta.code}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {db.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {db.engineName} {db.version}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {db.ownerFullname || db.ownerUsername}
                      </p>
                      <p className="text-xs text-slate-400">
                        @{db.ownerUsername}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[db.status]}`}
                      >
                        {statusLabels[db.status]}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className={`text-sm ${getUsageColor(db.cpuUsage)}`}>
                        {formatPercent(db.cpuUsage)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatNumber(db.cpuLimit)} vCPU
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className={`text-sm ${getUsageColor(db.ramUsage)}`}>
                        {formatPercent(db.ramUsage)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {renderRamDetail(db)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p
                        className={`text-sm ${getUsageColor(
                          db.storageUsagePercent
                        )}`}
                      >
                        {formatPercent(db.storageUsagePercent)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatUsagePair(db.usedStorage, db.storageLimit)}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDateTime(db.createdAt)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
          <p className="text-xs text-slate-500">
            Trang{" "}
            <span className="font-semibold text-slate-700">{page + 1}</span> /{" "}
            {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 0 || loading}
              onClick={() => onPageChange(Math.max(0, page - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft size={14} /> Trước
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages || loading}
              onClick={() => onPageChange(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sau <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
