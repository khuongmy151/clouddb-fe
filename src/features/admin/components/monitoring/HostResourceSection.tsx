import { Loader2 } from "lucide-react";
import ResourceChart from "../ResourceChart";
import type { HostChartData } from "../../api/monitoringApi";

export type MonitoringPeriod = "1" | "6" | "24";

interface HostResourceSectionProps {
  chartData: HostChartData;
  ramTotalGB: number;
  period: MonitoringPeriod;
  onPeriodChange: (period: MonitoringPeriod) => void;
  loading: boolean;
}

export default function HostResourceSection({
  chartData,
  ramTotalGB,
  period,
  onPeriodChange,
  loading,
}: HostResourceSectionProps) {
  const periodLabel =
    period === "1" ? "1 giờ" : period === "6" ? "6 giờ" : "24 giờ";

  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tài nguyên máy chủ
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi mức sử dụng CPU và RAM của máy chủ
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <span className="text-slate-600">CPU</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
              <span className="text-slate-600">RAM</span>
            </div>
          </div>
        </div>

        <div className="mb-4 flex gap-2">
          {(["1", "6", "24"] as MonitoringPeriod[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPeriodChange(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                period === p
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {p === "1" ? "1 giờ" : p === "6" ? "6 giờ" : "24 giờ"}
            </button>
          ))}
        </div>

        {chartData.labels.length > 0 ? (
          <ResourceChart data={chartData} ramTotalGB={ramTotalGB || 16} />
        ) : (
          <div className="flex h-56 items-center justify-center text-sm text-slate-400">
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-blue-600" />
                Đang tải dữ liệu biểu đồ...
              </span>
            ) : (
              "Chưa có dữ liệu lịch sử tài nguyên máy chủ."
            )}
          </div>
        )}

        <div className="mt-3 flex justify-between gap-3 text-[11px] text-slate-400">
          <span>Đơn vị: % sử dụng (tự ghi nhận mỗi 5 phút)</span>
          <span>Dữ liệu trong {periodLabel} gần đây</span>
        </div>
      </div>
    </section>
  );
}