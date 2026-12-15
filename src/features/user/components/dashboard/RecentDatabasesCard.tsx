import { ArrowRight, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DashboardDatabaseItem } from '../../api/dashboardApi';

interface RecentDatabasesCardProps {
  databases: DashboardDatabaseItem[];
}

function getEngineName(db: DashboardDatabaseItem): string {
  return db.engineName || db.typeName || db.typeDatabaseName || 'Database';
}

function getEngineIconColor(engine: string): string {
  const normalized = engine.toLowerCase();
  if (normalized.includes('mysql')) return 'text-orange-500';
  if (normalized.includes('postgre')) return 'text-blue-600';
  if (normalized.includes('sql') || normalized.includes('mssql')) return 'text-red-500';
  if (normalized.includes('mongo')) return 'text-emerald-600';
  return 'text-gray-500';
}

function getStatusBadge(status: string): { label: string; dotColor: string } {
  const upper = (status || '').toUpperCase();
  switch (upper) {
    case 'RUNNING':
      return { label: 'Running', dotColor: 'bg-emerald-500' };
    case 'STOPPED':
      return { label: 'Stopped', dotColor: 'bg-amber-400' };
    case 'CREATING':
    case 'PENDING':
      return { label: 'Creating', dotColor: 'bg-sky-500' };
    case 'ERROR':
    case 'FAILED':
      return { label: 'Error', dotColor: 'bg-red-500' };
    default:
      return { label: status || 'Unknown', dotColor: 'bg-gray-400' };
  }
}

function formatStorage(db: DashboardDatabaseItem): string {
  const gb = db.usedStorage ?? db.storage ?? db.storageLimit;
  if (gb == null) return '—';
  if (gb < 1) {
    return `${Math.round(gb * 1024)} MB`;
  }
  return `${Number(gb.toFixed(2))} GB`;
}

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

export default function RecentDatabasesCard({ databases }: RecentDatabasesCardProps) {
  return (
    <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Cơ sở dữ liệu gần đây</h3>
        </div>
        <Link
          to="/databases"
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
              <th className="px-5 py-3">Tên cơ sở dữ liệu</th>
              <th className="px-5 py-3">Loại</th>
              <th className="px-5 py-3">Dung lượng</th>
              <th className="px-5 py-3">Trạng thái</th>
              <th className="px-5 py-3">Ngày tạo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {databases.map((db) => {
              const engine = getEngineName(db);
              const badge = getStatusBadge(db.status);
              return (
                <tr key={db.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/databases/${db.id}`}
                      className="flex items-center gap-2.5 group"
                    >
                      <Database className={`w-4 h-4 shrink-0 ${getEngineIconColor(engine)}`} />
                      <span className="font-medium text-gray-900 group-hover:text-blue-600 transition">
                        {db.name}
                      </span>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">{engine}</td>
                  <td className="px-5 py-3.5 text-gray-600">{formatStorage(db)}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dotColor}`} />
                      <span className="text-gray-700">{badge.label}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                    {formatDateTime(db.createdAt)}
                  </td>
                </tr>
              );
            })}

            {databases.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-gray-400">
                  Bạn chưa có cơ sở dữ liệu nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
