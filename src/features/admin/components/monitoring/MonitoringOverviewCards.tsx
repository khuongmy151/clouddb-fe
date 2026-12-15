import { Link } from "react-router-dom";
import { Cpu, Database, MemoryStick, Users } from "lucide-react";
import type { HostOverview } from "../../api/monitoringApi";

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  description: React.ReactNode;
  icon: React.ElementType;
  iconClass: string;
  progress?: number;
  progressClass?: string;
  to?: string;
}

function MetricCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  iconClass,
  progress,
  progressClass,
  to,
}: MetricCardProps) {
  const content = (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm ${
        to ? "cursor-pointer hover:border-blue-200 hover:bg-slate-50/50" : ""
      }`}
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mb-3 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-slate-900">
          {value}
        </span>
        {unit && <span className="text-sm text-slate-500">{unit}</span>}
      </div>

      {progress !== undefined && (
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${progressClass ?? "bg-blue-600"}`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      )}

      <div className="text-xs leading-5 text-slate-500">{description}</div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block no-underline">
        {content}
      </Link>
    );
  }

  return content;
}

export default function MonitoringOverviewCards({
  overview,
}: {
  overview: HostOverview | null;
}) {
  const cpuUsage = overview ? Math.round(overview.cpuUsagePercent) : 0;
  const ramUsage = overview ? Math.round(overview.ramUsagePercent) : 0;
  const ramTotalGB = overview?.ramTotalGb ?? 0;
  const ramUsedGB = overview ? overview.ramUsedGb.toFixed(1) : "0.0";

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <MetricCard
        title="CPU Máy chủ"
        value={cpuUsage}
        unit="%"
        icon={Cpu}
        iconClass="bg-blue-50 text-blue-600"
        progress={cpuUsage}
        progressClass="bg-blue-600"
        description="Mức sử dụng CPU toàn máy"
      />

      <MetricCard
        title="RAM Máy chủ"
        value={ramUsage}
        unit="%"
        icon={MemoryStick}
        iconClass="bg-teal-50 text-teal-700"
        progress={ramUsage}
        progressClass="bg-teal-600"
        description={
          <>
            Đang sử dụng{" "}
            <span className="font-semibold text-slate-700">
              {ramUsedGB} GB / {ramTotalGB.toFixed(1)} GB
            </span>
          </>
        }
      />

      <MetricCard
        title="Tổng người dùng"
        value={overview?.totalUsers ?? 0}
        unit="người"
        icon={Users}
        iconClass="bg-violet-50 text-violet-700"
        description="Tổng số tài khoản đã đăng ký"
        to="/users"
      />

      <MetricCard
        title="Tổng database"
        value={overview?.totalDatabases ?? 0}
        unit="dịch vụ"
        icon={Database}
        iconClass="bg-amber-50 text-amber-700"
        description="Tổng dịch vụ database được cấp phát"
        to="/admin/databasess"
      />
    </div>
  );
}