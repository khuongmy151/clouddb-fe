import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Play,
  Square,
  RotateCw,
  Loader2,
  AlertCircle,
  RefreshCw,
  Database as DatabaseIcon,
} from 'lucide-react';
import { dbConfigApi, getErrorMessage } from '../admin/api/dbConfigApi';
import type { TypeDatabase } from '../admin/types/dbConfig';
import { env } from '../../core/config/env';
import { UI_CONFIG } from '../../core/config/constants';
import { formatDateTime } from '../../core/utils/date';
import {
  databaseApi,
  DATABASE_STATUS_META,
  getDbLogo,
  type DatabaseResponse,
} from './api/databaseApi';

const PAGE_SIZE = UI_CONFIG.DEFAULT_PAGE_SIZE;

export default function Databases() {
  const [dbs, setDbs] = useState<DatabaseResponse[]>([]);
  const [types, setTypes] = useState<TypeDatabase[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [page, setPage] = useState(1);

  const typeMap = useMemo(() => {
    const map = new Map<number, TypeDatabase>();
    types.forEach((t) => map.set(t.id, t));
    return map;
  }, [types]);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dbList, typeList] = await Promise.all([
        databaseApi.getMyDatabases(),
        dbConfigApi.getAllTypes(),
      ]);
      setDbs(dbList);
      setTypes(typeList);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Tự động poll nếu danh sách đang có DB ở trạng thái CREATING
  const hasCreatingDb = useMemo(
    () => dbs.some((d) => d.status === 'CREATING'),
    [dbs]
  );

  useEffect(() => {
    if (!hasCreatingDb) return;

    const timer = window.setInterval(async () => {
      try {
        const latest = await databaseApi.getMyDatabases();
        setDbs(latest);
      } catch {
        // Bỏ qua lỗi mạng tạm thời khi poll nền
      }
    }, env.dbCreatingPollMs);

    return () => window.clearInterval(timer);
  }, [hasCreatingDb]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return dbs.filter((d) => {
      const matchSearch = !keyword || d.name.toLowerCase().includes(keyword);
      const matchType = filterType === 'all' || String(d.idTypeDB) === filterType;
      return matchSearch && matchType;
    });
  }, [dbs, search, filterType]);

  useEffect(() => {
    setPage(1);
  }, [search, filterType]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleAction = async (
    id: number,
    action: 'start' | 'stop' | 'restart'
  ) => {
    setActionLoadingId(id);
    setActionError(null);
    try {
      const updated =
        action === 'start'
          ? await databaseApi.startDatabase(id)
          : action === 'stop'
          ? await databaseApi.stopDatabase(id)
          : await databaseApi.restartDatabase(id);

      setDbs((prev) => prev.map((db) => (db.id === id ? updated : db)));
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Database</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchInitialData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg disabled:opacity-50"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <Link
            to="/databases/create"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Tạo DB
          </Link>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên DB"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Lọc:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Tất cả</option>
            {types.map((t) => (
              <option key={t.id} value={String(t.id)}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-xs font-medium underline hover:text-red-800"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left font-medium text-gray-600">Loại DB</th>
                <th className="px-5 py-3 text-left font-medium text-gray-600">Tên DB</th>
                <th className="px-5 py-3 text-left font-medium text-gray-600">Cấu hình</th>
                <th className="px-5 py-3 text-left font-medium text-gray-600">Trạng thái</th>
                <th className="px-5 py-3 text-left font-medium text-gray-600">Ngày tạo</th>
                <th className="px-5 py-3 text-left font-medium text-gray-600">Chức năng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                      Đang tải danh sách database...
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center">
                    <div className="inline-flex flex-col items-center gap-2 text-red-600">
                      <div className="flex items-center gap-1.5 text-sm">
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                      </div>
                      <button
                        type="button"
                        onClick={fetchInitialData}
                        className="px-3 py-1.5 text-xs font-medium bg-red-50 border border-red-200 rounded-md hover:bg-red-100"
                      >
                        Thử lại
                      </button>
                    </div>
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
                    Không tìm thấy database nào
                  </td>
                </tr>
              ) : (
                paginated.map((db) => {
                  const typeInfo = typeMap.get(db.idTypeDB);
                  const typeName = typeInfo?.name || `Type #${db.idTypeDB}`;
                  const logo = getDbLogo(typeName);
                  const statusMeta = DATABASE_STATUS_META[db.status];
                  const isBusy = actionLoadingId === db.id;
                  const isControllable =
                    db.status === 'RUNNING' || db.status === 'STOPPED';

                  return (
                    <tr key={db.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 text-gray-700 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {logo ? (
                            <img
                              src={logo}
                              alt={typeName}
                              className="w-5 h-5 object-contain"
                            />
                          ) : (
                            <DatabaseIcon className="w-4 h-4 text-gray-400" />
                          )}
                          <span>
                            {typeName} {db.version}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <Link
                          to={`/databases/${db.id}`}
                          className="font-medium text-blue-600 hover:underline"
                        >
                          {db.name}
                        </Link>
                      </td>

                      <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                        {db.cpu ?? 0} vCPU / {db.ram ?? 0} GB / {db.storage ?? 0} GB
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium ${statusMeta.badgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                        {formatDateTime(db.createdAt)}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {db.status === 'CREATING' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-blue-600">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Đang khởi tạo...
                          </span>
                        ) : db.status === 'FAILED' ? (
                          <span className="text-xs text-gray-400">Không khả dụng</span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            {db.status === 'RUNNING' ? (
                              <button
                                type="button"
                                disabled={isBusy || !isControllable}
                                onClick={() => handleAction(db.id, 'stop')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-md disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Square className="w-3.5 h-3.5" />
                                )}
                                Dừng DB
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy || !isControllable}
                                onClick={() => handleAction(db.id, 'start')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Play className="w-3.5 h-3.5" />
                                )}
                                Chạy DB
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={isBusy || !isControllable}
                              onClick={() => handleAction(db.id, 'restart')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md disabled:opacity-50"
                              title="Khởi động lại DB"
                            >
                              <RotateCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                              Restart
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
          <span>
            Hiển thị {paginated.length} / {filtered.length} (tổng {dbs.length})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              « Trước
            </button>
            <span className="px-2">
              Trang {page} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Sau »
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
