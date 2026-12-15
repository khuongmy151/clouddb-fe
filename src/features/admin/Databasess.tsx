import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { UI_CONFIG } from "../../core/config/constants";
import { adminDatabaseApi } from "./api/databaseApi";
import { dbConfigApi, getErrorMessage } from "./api/dbConfigApi";
import type {
  AdminDatabaseItem,
  AdminDatabaseSortField,
  AdminDatabaseSummary,
  DatabaseStatus,
  SortDirection,
} from "./types/database";
import type { TypeDatabase } from "./types/dbConfig";
import DatabaseStatsCards from "./components/databases/DatabaseStatsCards";
import DatabaseFilters from "./components/databases/DatabaseFilters";
import DatabaseTable from "./components/databases/DatabaseTable";

const PAGE_SIZE = UI_CONFIG.DEFAULT_PAGE_SIZE;

export default function Databases() {
  // Data
  const [databases, setDatabases] = useState<AdminDatabaseItem[]>([]);
  const [summary, setSummary] = useState<AdminDatabaseSummary>({
    total: 0,
    running: 0,
    stopped: 0,
    creating: 0,
    failed: 0,
  });
  const [engineTypes, setEngineTypes] = useState<TypeDatabase[]>([]);

  // Pagination
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Filters
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [engineFilter, setEngineFilter] = useState<string>("all");

  // Sorting
  const [sortBy, setSortBy] = useState<AdminDatabaseSortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  // UI states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(0);
    }, UI_CONFIG.SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    dbConfigApi
      .getAllTypes()
      .then((types) => setEngineTypes(types))
      .catch(() => {});
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      const data = await adminDatabaseApi.getSummary();
      setSummary(data);
    } catch {
      // Giữ nguyên số liệu cũ nếu summary lỗi tạm thời
    }
  }, []);

  const fetchDatabases = useCallback(
    async (isManualRefresh = false) => {
      try {
        if (isManualRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError(null);

        const data = await adminDatabaseApi.getAll({
          keyword: debouncedSearch || undefined,
          status:
            statusFilter !== "all"
              ? (statusFilter as DatabaseStatus)
              : undefined,
          idTypeDB: engineFilter !== "all" ? Number(engineFilter) : undefined,
          page,
          size: PAGE_SIZE,
          sortBy,
          sortDir,
        });

        setDatabases(data.content);
        setTotalElements(data.totalElements);
        setTotalPages(data.totalPages);
        setLastRefreshedAt(new Date());
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch, statusFilter, engineFilter, page, sortBy, sortDir]
  );

  useEffect(() => {
    fetchDatabases();
  }, [fetchDatabases]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleManualRefresh = async () => {
    await Promise.all([fetchDatabases(true), fetchSummary()]);
  };

  const handleSort = (field: AdminDatabaseSortField) => {
    setPage(0);
    if (sortBy === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
  };

  const hasActiveFilter =
    searchInput !== "" || engineFilter !== "all" || statusFilter !== "all";

  const handleClearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setEngineFilter("all");
    setStatusFilter("all");
    setPage(0);
  };

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 xl:p-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header + Snapshot Refresh */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Quản lý Database
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Danh sách các dịch vụ database đã được cấp phát trên hệ thống
            </p>
          </div>

          <div className="flex items-center gap-3">
            {lastRefreshedAt && (
              <span className="text-xs text-slate-400">
                Cập nhật lúc{" "}
                {lastRefreshedAt.toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            )}
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin text-blue-600" : ""}
              />
              Làm mới
            </button>
          </div>
        </div>

        {/* Stats nhanh */}
        <DatabaseStatsCards summary={summary} />

        {/* Filter + Search */}
        <DatabaseFilters
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          statusFilter={statusFilter}
          onStatusChange={(val) => {
            setStatusFilter(val);
            setPage(0);
          }}
          engineFilter={engineFilter}
          onEngineChange={(val) => {
            setEngineFilter(val);
            setPage(0);
          }}
          engineTypes={engineTypes}
          hasActiveFilter={hasActiveFilter}
          onClearFilters={handleClearFilters}
        />

        {/* Lỗi nếu có */}
        {error && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchDatabases()}
              className="font-medium underline hover:text-red-800"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Số lượng kết quả */}
        <p className="mb-3 text-sm text-slate-500">
          Hiển thị{" "}
          <span className="font-semibold text-slate-700">
            {databases.length}
          </span>{" "}
          / {totalElements} database
        </p>

        {/* Bảng danh sách & phân trang */}
        <DatabaseTable
          databases={databases}
          loading={loading}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
