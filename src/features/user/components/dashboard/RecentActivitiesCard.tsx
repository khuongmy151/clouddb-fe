import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DashboardActivityItem } from '../../api/dashboardApi';

interface RecentActivitiesCardProps {
  activities: DashboardActivityItem[];
}

const ACTION_TYPE_META: Record<string, { label: string; color: string }> = {
  CREATE_DB: { label: 'Tạo mới', color: 'text-emerald-600' },
  UPDATE_DB: { label: 'Cập nhật', color: 'text-blue-600' },
  DELETE_DB: { label: 'Xóa', color: 'text-red-500' },
  START_DB: { label: 'Khởi chạy', color: 'text-emerald-600' },
  RESTART_DB: { label: 'Khởi động lại', color: 'text-amber-600' },
  STOP_DB: { label: 'Tạm dừng', color: 'text-amber-600' },
  BACKUP_DB: { label: 'Sao lưu', color: 'text-blue-600' },
  RESTORE_DB: { label: 'Phục hồi', color: 'text-violet-600' },
  LOGIN: { label: 'Đăng nhập', color: 'text-gray-600' },
  LOGOUT: { label: 'Đăng xuất', color: 'text-gray-500' },
  CHANGE_PASSWORD: { label: 'Đổi mật khẩu', color: 'text-indigo-600' },
  CREATE_USER: { label: 'Tạo tài khoản', color: 'text-emerald-600' },
  UPDATE_USER: { label: 'Cập nhật tài khoản', color: 'text-blue-600' },
  DELETE_USER: { label: 'Xóa tài khoản', color: 'text-red-500' },
  BAN_USER: { label: 'Khóa tài khoản', color: 'text-red-600' },
  UNBAN_USER: { label: 'Mở khóa', color: 'text-emerald-600' },
  ASSIGN_ROLE: { label: 'Phân quyền', color: 'text-violet-600' },
};

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export default function RecentActivitiesCard({ activities }: RecentActivitiesCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Hoạt động gần đây</h3>
        </div>
        <Link
          to="/my-activities"
          className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          Xem tất cả
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-50">
              <th className="px-5 py-3">Thời gian</th>
              <th className="px-5 py-3">Mô tả hoạt động</th>
              <th className="px-5 py-3">Loại</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {activities.map((act) => {
              const meta = ACTION_TYPE_META[act.actionType] ?? {
                label: act.actionType,
                color: 'text-gray-600',
              };
              return (
                <tr key={act.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                    {formatDateTime(act.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-gray-800">{act.description}</td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className={`font-medium ${meta.color}`}>{meta.label}</span>
                  </td>
                </tr>
              );
            })}

            {activities.length === 0 && (
              <tr>
                <td colSpan={3} className="px-5 py-10 text-center text-sm text-gray-400">
                  Chưa có hoạt động nào gần đây.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
