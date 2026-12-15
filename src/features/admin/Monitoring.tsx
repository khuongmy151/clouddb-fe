import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Clock3, RefreshCw } from "lucide-react";
import {
  monitoringApi,
  type HostChartData,
  type HostOverview,
  type TopDatabaseItem,
} from "./api/monitoringApi";
import { dbConfigApi } from "./api/dbConfigApi";
import MonitoringOverviewCards from "./components/monitoring/MonitoringOverviewCards";
import HostResourceSection, {
  type MonitoringPeriod,
} from "./components/monitoring/HostResourceSection";
import TopDatabasesTable, {
  type EngineOption,
  type MonitoringSortKey,
} from "./components/monitoring/TopDatabasesTable";

function extractErrorMessage(err: unknown): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: string } } }).response?.data
      ?.message === "string"
  ) {
    return (err as { response: { data: { message: string } } }).response.data
      .message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "Không thể tải dữ liệu giám sát hệ thống.";
}

export default function SystemMonitoring() {
  const [overview, setOverview] = useState<HostOverview | null>(null);
  const [chartData, setChartData] = useState<HostChartData>({
    labels: [],
    cpu: [],
    ram: [],
  });
  const [databases, setDatabases] = useState<TopDatabaseItem[]>([]);
  const [dbTypes, setDbTypes] = useState<EngineOption[]>([]);

  const [sortBy, setSortBy] = useState<MonitoringSortKey>("cpu");
  const [engineFilter, setEngineFilter] = useState<string>("all");
  const [period, setPeriod] = useState<MonitoringPeriod>("1");

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    dbConfigApi
      .getAllTypes()
      .then((types: EngineOption[]) => setDbTypes(types))
      .catch(() => {});
  }, []);

  const fetchMonitoring = useCallback(
    async (refreshMetrics = false) => {
      if (refreshMetrics) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const res = await monitoringApi.getSystemMonitoring({
          periodHours: Number(period) as 1 | 6 | 24,
          sortBy,
          idTypeDB: engineFilter === "all" ? null : Number(engineFilter),
          refresh: refreshMetrics,
        });
        setOverview(res.overview);
        setChartData(res.chart);
        setDatabases(res.topDatabases);
        setLastUpdated(
          res.overview.updatedAt ? new Date(res.overview.updatedAt) : new Date(),
        );
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [period, sortBy, engineFilter],
  );

  useEffect(() => {
    fetchMonitoring(false);
  }, [fetchMonitoring]);

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 xl:p-8">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Giám sát hệ thống
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Theo dõi tài nguyên máy chủ và mức sử dụng database trên toàn hệ
              thống.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Clock3 size={15} />
              <span>
                Cập nhật lúc{" "}
                {lastUpdated.toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            </div>

            <button
              type="button"
              onClick={() => fetchMonitoring(true)}
              disabled={isRefreshing || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
            >
              <RefreshCw
                size={16}
                className={isRefreshing ? "animate-spin" : ""}
              />
              {isRefreshing ? "Đang cập nhật..." : "Làm mới"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchMonitoring(false)}
              className="text-xs font-medium underline"
            >
              Thử lại
            </button>
          </div>
        )}

        <MonitoringOverviewCards overview={overview} />

        <HostResourceSection
          chartData={chartData}
          ramTotalGB={overview?.ramTotalGb ?? 0}
          period={period}
          onPeriodChange={setPeriod}
          loading={loading}
        />

        <TopDatabasesTable
          databases={databases}
          dbTypes={dbTypes}
          engineFilter={engineFilter}
          onEngineFilterChange={setEngineFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          loading={loading}
        />
      </div>
    </div>
  );
}