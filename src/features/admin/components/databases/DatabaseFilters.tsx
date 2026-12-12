import { Filter, Search } from "lucide-react";
import type { TypeDatabase } from "../../types/dbConfig";

interface DatabaseFiltersProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  engineFilter: string;
  onEngineChange: (value: string) => void;
  engineTypes: TypeDatabase[];
  hasActiveFilter: boolean;
  onClearFilters: () => void;
}

export default function DatabaseFilters({
  searchInput,
  onSearchChange,
  statusFilter,
  onStatusChange,
  engineFilter,
  onEngineChange,
  engineTypes,
  hasActiveFilter,
  onClearFilters,
}: DatabaseFiltersProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative w-full max-w-md flex-1">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          placeholder="Tìm theo tên database hoặc chủ sở hữu..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Lọc trạng thái */}
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="RUNNING">Running</option>
            <option value="STOPPED">Stopped</option>
            <option value="CREATING">Creating</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>

        {/* Lọc hệ quản trị (động từ DB) */}
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <select
            value={engineFilter}
            onChange={(e) => onEngineChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">Tất cả hệ quản trị</option>
            {engineTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-xl px-3 py-2.5 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>
    </div>
  );
}