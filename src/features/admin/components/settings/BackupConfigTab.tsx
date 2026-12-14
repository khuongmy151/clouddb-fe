import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Loader2, Save } from 'lucide-react';
import { backupConfigApi, type BackupConfigItem } from '../../api/backupConfigApi';
import { getErrorMessage } from '../../api/dbConfigApi';

export default function BackupConfigTab() {
  const [configs, setConfigs] = useState<BackupConfigItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [backupTime, setBackupTime] = useState('02:00');
  const [retentionDays, setRetentionDays] = useState(7);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchConfigs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await backupConfigApi.getAll();
      setConfigs(list);
      if (list.length > 0) {
        setSelectedId((prev) => {
          const exists = list.some((item) => item.idTypeDB === prev);
          return exists ? prev : list[0].idTypeDB;
        });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  const currentConfig = configs.find((item) => item.idTypeDB === selectedId) ?? null;

  useEffect(() => {
    if (!currentConfig) return;
    setBackupTime(currentConfig.backupTime || '02:00');
    setRetentionDays(currentConfig.retentionDays ?? 7);
    setSuccessMessage(null);
    setError(null);
  }, [currentConfig]);

  const isDirty =
    currentConfig !== null &&
    (backupTime !== currentConfig.backupTime ||
      retentionDays !== currentConfig.retentionDays);

  const handleSave = async () => {
    if (!currentConfig || saving) return;

    if (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > 90) {
      setError('Số ngày lưu trữ phải là số nguyên từ 1 đến 90.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const updated = await backupConfigApi.update(currentConfig.idTypeDB, {
        backupTime,
        retentionDays,
      });

      setConfigs((prev) =>
        prev.map((item) =>
          item.idTypeDB === updated.idTypeDB ? updated : item
        )
      );
      setSuccessMessage(`Đã lưu lịch sao lưu cho ${updated.name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
        Đang tải cấu hình sao lưu...
      </div>
    );
  }

  if (configs.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-gray-500">
        Chưa có loại Database nào được cấu hình trong hệ thống.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Cấu hình sao lưu tự động
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Hệ thống tự động sao lưu hàng ngày theo giờ Việt Nam (GMT+7) cho từng loại Database.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !isDirty}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
        </button>
      </div>

      {/* Chọn loại Database */}
      <div className="flex flex-wrap gap-2">
        {configs.map((item) => (
          <button
            key={item.idTypeDB}
            type="button"
            onClick={() => setSelectedId(item.idTypeDB)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition inline-flex items-center gap-2 ${
              selectedId === item.idTypeDB
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <span>{item.name}</span>
            <span
              className={`text-xs ${
                selectedId === item.idTypeDB ? 'text-blue-100' : 'text-gray-400'
              }`}
            >
              {item.backupTime}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {currentConfig && (
        <div className="border border-gray-200 rounded-xl p-5 space-y-5 bg-gray-50/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium text-gray-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Lịch sao lưu hàng ngày cho{' '}
              <span className="text-blue-600">{currentConfig.name}</span>
            </h3>
            {currentConfig.lastBackupDate && (
              <span className="text-xs text-gray-500">
                Chạy gần nhất: {currentConfig.lastBackupDate}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="backup-time-input"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Giờ sao lưu tự động
              </label>
              <input
                id="backup-time-input"
                type="time"
                value={backupTime}
                onChange={(e) => setBackupTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              />
              <p className="text-xs text-gray-500 mt-1">
                Nên đặt lệch nhau giữa các loại DB (vd: 02:00, 02:30, 03:00) để tránh nghẽn ổ đĩa
              </p>
            </div>

            <div>
              <label
                htmlFor="retention-days-input"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Số ngày giữ bản sao lưu (Retention days)
              </label>
              <input
                id="retention-days-input"
                type="number"
                min={1}
                max={90}
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              />
              <p className="text-xs text-gray-500 mt-1">
                Các bản sao lưu cũ hơn {retentionDays || 1} ngày sẽ tự động bị xóa
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}