import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Clock3, Loader2, RefreshCw } from 'lucide-react';
import {
  databaseApi,
  type DatabaseResourcesResponse,
  type DatabaseStatus,
} from '../api/databaseApi';
import { getErrorMessage } from '../../admin/api/dbConfigApi';
import { formatUsagePair } from '../../../core/utils/formatStorage';

interface DatabaseResourceUsageProps {
  databaseId: number;
  status: DatabaseStatus;
  cpuLimit: number;
  ramLimit: number;
  storageLimit: number;
  usedStorage: number;
}

type HistoryHours = 6 | 12 | 24;
type ChartMetric = 'cpu' | 'ram';
type FetchMode = 'initial' | 'manual' | 'auto';

const DEFAULT_AUTO_REFRESH_MS = 180_000; // 3 phút
const ENV_REFRESH_MS = Number(import.meta.env.VITE_RESOURCE_REFRESH_MS);
const AUTO_REFRESH_MS =
  Number.isFinite(ENV_REFRESH_MS) && ENV_REFRESH_MS >= 60_000
    ? ENV_REFRESH_MS
    : DEFAULT_AUTO_REFRESH_MS;

export default function DatabaseResourceUsage({
  databaseId,
  status,
  cpuLimit,
  ramLimit,
  storageLimit,
  usedStorage,
}: DatabaseResourceUsageProps) {
  const [data, setData] = useState<DatabaseResourcesResponse | null>(null);
  const [hours, setHours] = useState<HistoryHours>(24);
  const [metric, setMetric] = useState<ChartMetric>('cpu');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef(false);

  const fetchResources = useCallback(
    async (mode: FetchMode = 'initial') => {
      if (mode === 'auto' && inFlightRef.current) return;

      inFlightRef.current = true;
      if (mode === 'manual') {
        setRefreshing(true);
        setError(null);
      } else if (mode === 'initial') {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await databaseApi.getDatabaseResources(databaseId, {
          hours,
          refresh: mode === 'manual' || mode === 'auto',
        });
        setData(res);
        if (mode === 'auto') {
          setError(null);
        }
      } catch (err) {
        // Bỏ qua lỗi mạng tạm thời khi tự động làm mới ngầm
        if (mode !== 'auto') {
          setError(getErrorMessage(err));
        }
      } finally {
        inFlightRef.current = false;
        if (mode === 'manual') {
          setRefreshing(false);
        } else if (mode === 'initial') {
          setLoading(false);
        }
      }
    },
    [databaseId, hours]
  );

  // Tải lần đầu và khi đổi khung giờ / trạng thái container
  useEffect(() => {
    fetchResources('initial');
  }, [fetchResources, status]);

  // Tự động làm mới định kỳ khi container đang RUNNING và tab đang hiển thị
  useEffect(() => {
    if (status !== 'RUNNING') return;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      fetchResources('auto');
    }, AUTO_REFRESH_MS);

    return () => window.clearInterval(timer);
  }, [fetchResources, status]);

  const effectiveCpuLimit = data?.cpuLimitCores ?? cpuLimit;
  const effectiveRamLimit = data?.ramLimitGb ?? ramLimit;
  const effectiveStorageLimit = data?.storageLimitGb ?? storageLimit;
  const effectiveUsedStorage = data?.storageUsedGb ?? usedStorage;

  const cpuPercent = data?.cpuPercent ?? 0;
  const cpuUsedCores = data?.cpuUsedCores ?? 0;
  const ramPercent = data?.ramPercent ?? 0;
  const ramUsedGb = data?.ramUsedGb ?? 0;
  const storagePercent =
    data?.storagePercent ??
    (effectiveStorageLimit > 0
      ? Math.min(100, Math.round((effectiveUsedStorage / effectiveStorageLimit) * 100))
      : 0);

  const history = data?.history ?? [];

  const updatedText = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  const autoRefreshMinutes = Math.round(AUTO_REFRESH_MS / 60_000);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Sử dụng tài nguyên</h3>

        <div className="flex flex-wrap items-center gap-3">
          {updatedText && (
            <span className="inline-flex items-center gap-1.5 text-xs text-gray-400">
              <Clock3 className="w-3.5 h-3.5" />
              Cập nhật lúc {updatedText}
              {status === 'RUNNING' && (
                <span>• Tự làm mới mỗi {autoRefreshMinutes} phút</span>
              )}
            </span>
          )}
          <button
            type="button"
            disabled={refreshing || loading || status === 'CREATING'}
            onClick={() => fetchResources('manual')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Đang đo...' : 'Làm mới'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <span className="inline-flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => fetchResources('initial')}
            className="font-medium underline"
          >
            Thử lại
          </button>
        </div>
      )}

      <div className="bg-gray-900 rounded-lg p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs text-gray-400">
            Gói cấu hình: {effectiveCpuLimit} vCPU • {effectiveRamLimit} GB RAM •{' '}
            {effectiveStorageLimit} GB Ổ đĩa
          </span>
          {status !== 'RUNNING' && (
            <span className="text-[11px] text-amber-300">
              Container chưa chạy — CPU & RAM hiện tại bằng 0%
            </span>
          )}
        </div>

        {/* 3 thanh sử dụng hiện tại */}
        <div className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span>Memory used ({ramPercent.toFixed(1)}%)</span>
              <span>{formatUsagePair(ramUsedGb, effectiveRamLimit)}</span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${Math.min(ramPercent, 100)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span>CPU ({cpuPercent.toFixed(1)}%)</span>
              <span>
                {cpuUsedCores.toFixed(2)} / {effectiveCpuLimit} vCPU
              </span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${Math.min(cpuPercent, 100)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span>Storage used ({storagePercent.toFixed(1)}%)</span>
              <span>{formatUsagePair(effectiveUsedStorage, effectiveStorageLimit)}</span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all"
                style={{ width: `${Math.min(storagePercent, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Biểu đồ lịch sử */}
        <div className="mt-6 pt-5 border-t border-gray-800">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h4 className="text-sm font-semibold text-white">
                {metric === 'cpu' ? 'CPU Usage History' : 'RAM Usage History'}
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">
                Mức sử dụng {metric === 'cpu' ? 'CPU' : 'RAM'} thu thập định kỳ mỗi 30 phút
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-gray-800 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setMetric('cpu')}
                  className={`px-2.5 py-1 rounded-md transition ${
                    metric === 'cpu'
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  CPU (%)
                </button>
                <button
                  type="button"
                  onClick={() => setMetric('ram')}
                  className={`px-2.5 py-1 rounded-md transition ${
                    metric === 'ram'
                      ? 'bg-teal-600 text-white font-medium'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  RAM (%)
                </button>
              </div>

              <div className="inline-flex rounded-lg bg-gray-800 p-0.5 text-xs">
                {([6, 12, 24] as HistoryHours[]).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHours(h)}
                    className={`px-2.5 py-1 rounded-md transition ${
                      hours === h
                        ? 'bg-gray-700 text-white font-medium'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading && !data ? (
            <div className="h-48 flex items-center justify-center text-xs text-gray-400 gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
              Đang tải lịch sử tài nguyên...
            </div>
          ) : history.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-gray-400">
              Chưa có dữ liệu lịch sử trong {hours} giờ gần đây. Hãy bấm “Làm mới” khi database đang chạy.
            </div>
          ) : (
            <div>
              <div className="relative h-48 pl-10 pr-2 pt-5 pb-1">
                {/* Đường lưới ngang 0% - 50% - 100% */}
                {[100, 50, 0].map((tick) => (
                  <div
                    key={tick}
                    className="absolute left-0 right-2 flex items-center pointer-events-none"
                    style={{ bottom: `${tick * 0.85 + 6}%` }}
                  >
                    <span className="w-8 text-right pr-2 text-[10px] text-gray-500">
                      {tick}%
                    </span>
                    <div className="flex-1 border-t border-gray-800" />
                  </div>
                ))}

                {/* Các cột dữ liệu */}
                <div className="relative z-10 h-full flex items-end gap-2">
                  {history.map((point) => {
                    const value =
                      metric === 'cpu' ? point.cpuPercent : point.ramPercent;
                    const barHeight = Math.max(value, 2);
                    const barColor =
                      metric === 'cpu'
                        ? 'bg-blue-600 hover:bg-blue-500'
                        : 'bg-teal-500 hover:bg-teal-400';

                    return (
                      <div
                        key={point.timestamp}
                        className="flex-1 h-full flex flex-col justify-end items-center min-w-7"
                        title={`${point.label} — CPU: ${point.cpuPercent}% | RAM: ${point.ramPercent}%`}
                      >
                        <span className="text-[10px] text-gray-300 mb-1">
                          {Math.round(value)}%
                        </span>
                        <div className="w-full flex-1 flex items-end">
                          <div
                            className={`w-full rounded-t transition-all ${barColor}`}
                            style={{ height: `${Math.min(barHeight, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Nhãn trục X */}
              <div className="pl-10 pr-2 mt-2 flex gap-2">
                {history.map((point) => (
                  <div
                    key={`label-${point.timestamp}`}
                    className="flex-1 text-center text-[10px] text-gray-400 truncate min-w-7"
                  >
                    {point.label}
                  </div>
                ))}
              </div>

              <p className="text-center text-[11px] text-gray-400 mt-3">
                Thời gian (giờ)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
