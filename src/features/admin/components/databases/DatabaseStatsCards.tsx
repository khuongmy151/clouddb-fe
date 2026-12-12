import { AlertTriangle, Cpu, Database, HardDrive } from "lucide-react";
import type { AdminDatabaseSummary } from "../../types/database";

interface DatabaseStatsCardsProps {
  summary: AdminDatabaseSummary;
}

export default function DatabaseStatsCards({
  summary,
}: DatabaseStatsCardsProps) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Database size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Tổng database</p>
            <p className="text-2xl font-bold text-slate-900">{summary.total}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Cpu size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Đang chạy</p>
            <p className="text-2xl font-bold text-slate-900">
              {summary.running}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <HardDrive size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Đã dừng</p>
            <p className="text-2xl font-bold text-slate-900">
              {summary.stopped}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <AlertTriangle size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Lỗi / Đang tạo</p>
            <p className="text-2xl font-bold text-slate-900">
              {summary.failed + summary.creating}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}