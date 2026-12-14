import { useCallback, useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import DeleteDatabaseModal from './components/DeleteDatabaseModal';
import RestoreBackupModal from './components/RestoreBackupModal';
import CpuUsageChart from './components/CpuUsageChart';
import DatabaseLogs from './components/DatabaseLogs';
import {
  ArrowLeft,
  Play,
  Square,
  RotateCw,
  Trash2,
  Copy,
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  Download,
  Database as DatabaseIcon,
  Loader2,
  AlertCircle,
  Wrench,
} from 'lucide-react';
import { dbConfigApi, getErrorMessage } from '../admin/api/dbConfigApi';
import type { TypeDatabase } from '../admin/types/dbConfig';
import { formatDateTime } from '../../core/utils/date';
import {
  databaseApi,
  DATABASE_STATUS_META,
  getDbLogo,
  type DatabaseResponse,
} from './api/databaseApi';

export default function DatabaseDetail() {
  const DEFAULT_DB_NAME = 'defaultdb';

  const { id } = useParams();
  const navigate = useNavigate();
  const dbId = Number(id);

  const [db, setDb] = useState<DatabaseResponse | null>(null);
  const [typeInfo, setTypeInfo] = useState<TypeDatabase | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actionLoading, setActionLoading] = useState<'start' | 'stop' | 'restart' | null>(null);
  const [actionMessage, setActionMessage] = useState<{
    type: 'error' | 'info';
    text: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'log' | 'backup'>('overview');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<{
    id: number;
    file_name: string;
  } | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!Number.isFinite(dbId)) {
      setError('ID database không hợp lệ.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [detail, types] = await Promise.all([
        databaseApi.getDatabaseDetail(dbId),
        dbConfigApi.getAllTypes(),
      ]);
      setDb(detail);
      setTypeInfo(types.find((t) => t.id === detail.idTypeDB) || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [dbId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  // Tự động poll mỗi 3 giây khi DB đang ở trạng thái CREATING
  useEffect(() => {
    if (!db || db.status !== 'CREATING') return;

    const timer = window.setInterval(async () => {
      try {
        const latest = await databaseApi.getDatabaseDetail(db.id);
        setDb(latest);
      } catch {
        // Bỏ qua lỗi mạng tạm thời khi poll nền
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [db?.id, db?.status]);

  const handleContainerAction = async (action: 'start' | 'stop' | 'restart') => {
    if (!db || actionLoading) return;
    setActionLoading(action);
    setActionMessage(null);

    try {
      const updated =
        action === 'start'
          ? await databaseApi.startDatabase(db.id)
          : action === 'stop'
            ? await databaseApi.stopDatabase(db.id)
            : await databaseApi.restartDatabase(db.id);

      // Giữ lại password đã giải mã từ GET detail vì API start/stop/restart trả password = null
      setDb((prev) =>
        prev ? { ...updated, password: updated.password ?? prev.password } : updated
      );
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteDatabase = async () => {
    if (!db || deleting) return;
    setDeleting(true);
    setDeleteError(null);

    try {
      await databaseApi.deleteDatabase(db.id);
      setShowDeleteModal(false);
      navigate('/databases', { replace: true });
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const copyToClipboard = async (field: string, text: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 1500);
  };

  const handleRestore = (backupId: number, fileName: string) => {
    setSelectedBackup({ id: backupId, file_name: fileName });
    setShowRestoreModal(true);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Link
          to="/databases"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </Link>
        <div className="bg-white rounded-xl border border-gray-200 p-12 flex items-center justify-center gap-2 text-sm text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Đang tải thông tin database...
        </div>
      </div>
    );
  }

  if (error || !db) {
    return (
      <div className="space-y-4">
        <Link
          to="/databases"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </Link>
        <div className="bg-white rounded-xl border border-red-200 p-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-5 h-5" />
            <span>{error || 'Không tìm thấy database.'}</span>
          </div>
          <div>
            <button
              type="button"
              onClick={fetchDetail}
              className="px-4 py-2 text-sm font-medium bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  const typeName = typeInfo?.name || `Type #${db.idTypeDB}`;
  const logo = getDbLogo(typeName);
  const statusMeta = DATABASE_STATUS_META[db.status];
  const isControllable = db.status === 'RUNNING' || db.status === 'STOPPED';
  const canDeleteDb = db.status !== 'CREATING' && actionLoading === null && !deleting;

  const usedStorage = db.usedStorage ?? 0;
  const totalStorage = db.storage ?? 0;
  const storagePercent =
    totalStorage > 0 ? Math.min(100, Math.round((usedStorage / totalStorage) * 100)) : 0;

  // Fake log lines (Mock - đang phát triển)
  const logs = [
    '[2025-10-20 14:32:01] INFO  Connection established from 113.161.x.x',
    '[2025-10-20 14:32:05] INFO  Query executed: SELECT * FROM users LIMIT 10',
    '[2025-10-20 14:33:12] WARN  Slow query detected (1.2s)',
    '[2025-10-20 14:35:00] INFO  Backup started',
    '[2025-10-20 14:36:45] INFO  Backup completed successfully',
    '[2025-10-20 14:40:22] INFO  Connection closed',
  ];

  // Mock danh sách backup (đang phát triển)
  const backups = [
    {
      id: 1,
      file_name: `${db.name}_2025-10-28_023015.sql.gz`,
      file_size_mb: 124.5,
      status: 'SUCCESS',
      created_at: '2025-10-28 02:30:15',
    },
    {
      id: 2,
      file_name: `${db.name}_2025-10-25_023012.sql.gz`,
      file_size_mb: 118.2,
      status: 'SUCCESS',
      created_at: '2025-10-25 02:30:12',
    },
    {
      id: 3,
      file_name: `${db.name}_2025-10-22_023008.sql.gz`,
      file_size_mb: 0,
      status: 'FAILED',
      created_at: '2025-10-22 02:30:08',
    },
    {
      id: 4,
      file_name: `${db.name}_2025-10-19_023005.sql.gz`,
      file_size_mb: 105.8,
      status: 'SUCCESS',
      created_at: '2025-10-19 02:30:05',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Back */}
      <Link
        to="/databases"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại
      </Link>

      {/* Banner trạng thái CREATING / FAILED */}
      {db.status === 'CREATING' && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 flex items-center gap-2.5">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>
            Hệ thống đang khởi tạo container và cấu hình database. Trạng thái sẽ tự động cập nhật khi sẵn sàng...
          </span>
        </div>
      )}

      {db.status === 'FAILED' && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            Khởi tạo database thất bại. Bạn có thể kiểm tra chi tiết nguyên nhân trong Nhật ký hoạt động.
          </span>
        </div>
      )}

      {/* Thông báo lỗi hoặc nhắc tính năng đang phát triển */}
      {actionMessage && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${actionMessage.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
        >
          <div className="flex items-center gap-2">
            {actionMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Wrench className="w-4 h-4 shrink-0" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            className="text-xs font-medium underline shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden">
              {logo ? (
                <img src={logo} alt={typeName} className="w-8 h-8 object-contain" />
              ) : (
                <DatabaseIcon className="w-6 h-6 text-gray-500" />
              )}
            </div>

            <div>
              <h1 className="text-xl font-semibold text-gray-900">{db.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-sm text-gray-500">
                  {typeName} {db.version}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium ${statusMeta.badgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                  {statusMeta.label}
                </span>
                <span className="text-xs text-gray-400">
                  • Tạo lúc {formatDateTime(db.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Nút điều khiển container */}
          {isControllable && (
            <div className="flex items-center gap-2">
              {db.status === 'RUNNING' ? (
                <button
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={() => handleContainerAction('stop')}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
                >
                  {actionLoading === 'stop' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                  Dừng DB
                </button>
              ) : (
                <button
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={() => handleContainerAction('start')}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 transition"
                >
                  {actionLoading === 'start' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  Chạy DB
                </button>
              )}

              <button
                type="button"
                disabled={actionLoading !== null}
                onClick={() => handleContainerAction('restart')}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50 transition"
              >
                <RotateCw
                  className={`w-4 h-4 ${actionLoading === 'restart' ? 'animate-spin' : ''}`}
                />
                Khởi động lại
              </button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-6">
          <div className="flex gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`py-3 text-sm font-medium border-b-2 transition ${activeTab === 'overview'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
                }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('log')}
              className={`py-3 text-sm font-medium border-b-2 transition inline-flex items-center gap-1.5 ${activeTab === 'log'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
                }`}
            >
              Log
              <span className="px-1.5 py-0.5 text-[10px] rounded bg-amber-100 text-amber-700 font-medium">
                Đang phát triển
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`py-3 text-sm font-medium border-b-2 transition inline-flex items-center gap-1.5 ${activeTab === 'backup'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
                }`}
            >
              Backup
              <span className="px-1.5 py-0.5 text-[10px] rounded bg-amber-100 text-amber-700 font-medium">
                Đang phát triển
              </span>
            </button>
          </div>
        </div>

        {/* ===== OVERVIEW ===== */}
        {activeTab === 'overview' && (
          <div className="p-6 space-y-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Thông tin kết nối</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    key: 'host',
                    label: 'Host',
                    display: db.host || '—',
                    copyValue: db.host || '',
                  },
                  {
                    key: 'port',
                    label: 'Port',
                    display: db.portContainer ? String(db.portContainer) : '—',
                    copyValue: db.portContainer ? String(db.portContainer) : '',
                  },
                  {
                    key: 'database',
                    label: 'Database mặc định',
                    display: DEFAULT_DB_NAME,
                    copyValue: DEFAULT_DB_NAME,
                  },
                  {
                    key: 'username',
                    label: 'Username',
                    display: db.username || '—',
                    copyValue: db.username || '',
                  },
                  {
                    key: 'password',
                    label: 'Password',
                    display: db.password
                      ? showPassword
                        ? db.password
                        : '••••••••••••'
                      : '—',
                    copyValue: db.password || '',
                    isPassword: true,
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center gap-2">
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900 text-sm break-all">
                          {item.display}
                        </p>
                        {item.isPassword && db.password && (
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-gray-400 hover:text-gray-600"
                            title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          >
                            {showPassword ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        {item.copyValue && (
                          <button
                            type="button"
                            onClick={() => copyToClipboard(item.key, item.copyValue)}
                            className="text-gray-400 hover:text-gray-600"
                            title="Copy"
                          >
                            {copiedField === item.key ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-900">Sử dụng tài nguyên</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-medium">
                  <Wrench className="w-3 h-3" />
                  Giám sát realtime đang phát triển (số liệu mẫu)
                </span>
              </div>

              <div className="bg-gray-900 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-gray-400">
                    Gói cấu hình: {db.cpu ?? 0} vCPU • {db.ram ?? 0} GB RAM • {totalStorage} GB Ổ đĩa
                  </span>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Memory used (mẫu)</span>
                      <span>— / {db.ram ?? 0} GB</span>
                    </div>
                    <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: '40%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>CPU (mẫu)</span>
                      <span>— / {db.cpu ?? 0} vCPU</span>
                    </div>
                    <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '25%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Storage used ({storagePercent}%)</span>
                      <span>
                        {usedStorage} / {totalStorage} GB
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${storagePercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <CpuUsageChart />
              </div>
            </div>
          </div>
        )}

        {/* ===== LOG (Mock - đang phát triển) ===== */}
        {activeTab === 'log' && (
          <div>
            <div className="mx-6 mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 flex items-center gap-2">
              <Wrench className="w-4 h-4 shrink-0" />
              <span>
                Tính năng xem Log trực tiếp từ container <strong>đang phát triển</strong> — hiện đang hiển thị dữ liệu mẫu.
              </span>
            </div>
            <DatabaseLogs logs={logs} />
          </div>
        )}

        {/* ===== BACKUP (Mock - đang phát triển) ===== */}
        {activeTab === 'backup' && (
          <div className="p-6 space-y-5">
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 flex items-center gap-2">
              <Wrench className="w-4 h-4 shrink-0" />
              <span>
                Tính năng Sao lưu & Phục hồi <strong>đang phát triển</strong> — hiện đang hiển thị dữ liệu mẫu.
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Danh sách Backup</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Các bản sao lưu tự động của database
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Thời gian</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Tên file</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Dung lượng</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Trạng thái</th>
                    <th className="px-4 py-3 text-right font-medium text-gray-600">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {backups.map((backup) => (
                    <tr key={backup.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3.5 text-gray-700 whitespace-nowrap">
                        {backup.created_at}
                      </td>
                      <td className="px-4 py-3.5 text-gray-900 font-medium">
                        {backup.file_name}
                      </td>
                      <td className="px-4 py-3.5 text-gray-600">
                        {backup.status === 'SUCCESS'
                          ? `${backup.file_size_mb.toFixed(1)} MB`
                          : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${backup.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-700'
                            }`}
                        >
                          {backup.status === 'SUCCESS' ? 'Thành công' : 'Thất bại'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {backup.status === 'SUCCESS' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleRestore(backup.id, backup.file_name)}
                                className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Phục hồi
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setActionMessage({
                                    type: 'info',
                                    text: 'Tính năng tải file backup đang phát triển.',
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition"
                                title="Tải xuống"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Khu vực xóa database */}
      <section className="mt-8 border-t border-red-200 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            {db.status === 'CREATING'
              ? 'Không thể xóa database trong lúc hệ thống đang khởi tạo container.'
              : 'Xóa vĩnh viễn database, container và toàn bộ dữ liệu liên quan.'}
          </p>
          <button
            type="button"
            disabled={!canDeleteDb}
            onClick={() => {
              setDeleteError(null);
              setShowDeleteModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            Xóa database
          </button>
        </div>
      </section>

      {/* Modal Xóa Database */}
      <DeleteDatabaseModal
        isOpen={showDeleteModal}
        databaseName={db.name}
        isDeleting={deleting}
        error={deleteError}
        onCancel={() => {
          if (deleting) return;
          setShowDeleteModal(false);
          setDeleteError(null);
        }}
        onConfirm={handleDeleteDatabase}
      />

      {/* Modal Phục hồi Backup */}
      <RestoreBackupModal
        isOpen={showRestoreModal}
        databaseName={db.name}
        backupFileName={selectedBackup?.file_name || ''}
        onCancel={() => {
          setShowRestoreModal(false);
          setSelectedBackup(null);
        }}
        onConfirm={() => {
          setShowRestoreModal(false);
          setActionMessage({
            type: 'info',
            text: `Tính năng phục hồi từ "${selectedBackup?.file_name || ''}" đang phát triển.`,
          });
          setSelectedBackup(null);
        }}
      />
    </div>
  );
}