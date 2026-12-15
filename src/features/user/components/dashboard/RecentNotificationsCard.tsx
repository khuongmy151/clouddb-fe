import { AlertTriangle, Bell, CheckCircle2, HardDrive, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DashboardNotificationItem } from '../../api/dashboardApi';

interface RecentNotificationsCardProps {
  notifications: DashboardNotificationItem[];
  unreadCount: number;
}

function getNotificationVisual(type?: string) {
  const normalized = (type || '').toLowerCase();
  if (normalized.includes('success') || normalized.includes('database')) {
    return {
      bg: 'bg-emerald-100 text-emerald-600',
      Icon: CheckCircle2,
      defaultTitle: 'Thông báo cơ sở dữ liệu',
    };
  }
  if (normalized.includes('warn') || normalized.includes('error') || normalized.includes('alert')) {
    return {
      bg: 'bg-amber-100 text-amber-600',
      Icon: AlertTriangle,
      defaultTitle: 'Cảnh báo hệ thống',
    };
  }
  if (normalized.includes('auth') || normalized.includes('login') || normalized.includes('security')) {
    return {
      bg: 'bg-violet-100 text-violet-600',
      Icon: LogIn,
      defaultTitle: 'Bảo mật tài khoản',
    };
  }
  if (normalized.includes('backup')) {
    return {
      bg: 'bg-blue-100 text-blue-600',
      Icon: HardDrive,
      defaultTitle: 'Thông báo sao lưu',
    };
  }
  return {
    bg: 'bg-blue-100 text-blue-600',
    Icon: Bell,
    defaultTitle: 'Thông báo hệ thống',
  };
}

function formatTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  if (isToday) return `${hh}:${min}`;

  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm} ${hh}:${min}`;
}

export default function RecentNotificationsCard({
  notifications,
  unreadCount,
}: RecentNotificationsCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Thông báo</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-blue-50 text-blue-600">
              {unreadCount} mới
            </span>
          )}
        </div>
        <Link
          to="/notifications"
          className="text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          Xem tất cả
        </Link>
      </div>

      <div className="divide-y divide-gray-50">
        {notifications.map((item) => {
          const { bg, Icon, defaultTitle } = getNotificationVisual(item.type);
          const isRead = item.isRead ?? item.read ?? true;
          const content = (
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${bg}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm leading-snug ${
                    isRead ? 'font-medium text-gray-800' : 'font-semibold text-gray-900'
                  }`}
                >
                  {item.title || defaultTitle}
                </p>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{item.message}</p>
                <p className="text-[11px] text-gray-400 mt-1.5">{formatTime(item.createdAt)}</p>
              </div>
            </div>
          );

          return item.link ? (
            <Link
              key={item.id}
              to={item.link}
              className="block px-5 py-4 hover:bg-gray-50/50 transition"
            >
              {content}
            </Link>
          ) : (
            <div key={item.id} className="px-5 py-4 hover:bg-gray-50/50 transition">
              {content}
            </div>
          );
        })}

        {notifications.length === 0 && (
          <div className="px-5 py-10 text-center text-sm text-gray-400">
            Chưa có thông báo nào.
          </div>
        )}
      </div>
    </div>
  );
}
