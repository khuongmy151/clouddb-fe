import { Activity, ArrowRight, Database, HardDrive, Server, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DashboardWelcomeAndStatsProps {
  fullname: string;
  serverTime?: string;
  totalDatabases: number;
  runningDatabases: number;
}

function formatVietnameseDateTime(iso?: string): { dateText: string; timeText: string } {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) {
    return { dateText: '—', timeText: '' };
  }

  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = days[date.getDay()];
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');

  return {
    dateText: `${dayName}, ${dd}/${mm}/${yyyy}`,
    timeText: `${hh}:${min}`,
  };
}

export default function DashboardWelcomeAndStats({
  fullname,
  serverTime,
  totalDatabases,
  runningDatabases,
}: DashboardWelcomeAndStatsProps) {
  const { dateText, timeText } = formatVietnameseDateTime(serverTime);

  return (
    <>
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-100 p-6">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span>Xin chào, {fullname || 'bạn'}!</span>
              <span className="text-2xl">👋</span>
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Chào mừng bạn đến với hệ thống quản lý và cấp phát cơ sở dữ liệu CloudDB.
            </p>
          </div>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/80 rounded-lg border border-gray-100">
              {dateText}
              {timeText && (
                <>
                  <span className="text-gray-300">|</span>
                  {timeText}
                </>
              )}
            </span>
          </div>
        </div>
        <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-20 pointer-events-none hidden md:block">
          <Server className="w-32 h-32 text-sky-400" />
        </div>
      </div>

      {/* Stats + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tổng số cơ sở dữ liệu</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalDatabases}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Database className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Đang hoạt động</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {runningDatabases} / {totalDatabases}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
              <div className="relative">
                <Activity className="w-6 h-6 text-emerald-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Zap className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Thao tác nhanh</h3>
          </div>
          <div className="space-y-2">
            <Link
              to="/databases/create"
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition text-sm font-medium text-gray-700"
            >
              <span className="flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-600" />
                Tạo cơ sở dữ liệu mới
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </Link>
            <Link
              to="/databases"
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition text-sm font-medium text-gray-700"
            >
              <span className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-violet-600" />
                Quản lý cơ sở dữ liệu
              </span>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
