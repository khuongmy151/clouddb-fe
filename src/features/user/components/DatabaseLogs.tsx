import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Check,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { env } from '../../../core/config/env';
import { UI_CONFIG } from '../../../core/config/constants';
import {
  databaseApi,
  type DatabaseLogLevel,
  type DatabaseLogLine,
  type DatabaseStatus,
} from '../api/databaseApi';

type DatabaseLogsProps = {
  databaseId: number;
  databaseName: string;
  status: DatabaseStatus;
  isVisible?: boolean;
};

type LogEntry = DatabaseLogLine & {
  uid: number;
};

type ConnectionState = 'connecting' | 'live' | 'ended' | 'timeout' | 'error';

const MAX_DISPLAY_LINES = env.logStreamTail;
const DOWNLOAD_LINES = env.logDownloadTail;
const IDLE_TIMEOUT_MS = env.logIdleTimeoutMs;
const IDLE_TIMEOUT_MINUTES = Math.round(IDLE_TIMEOUT_MS / 60_000);
const IDLE_CHECK_INTERVAL_MS = 15 * 1000;
const ACTIVITY_THROTTLE_MS = 3 * 1000;

const LEVEL_STYLES: Record<DatabaseLogLevel, { badge: string; text: string }> = {
  ERROR: {
    badge: 'bg-red-500/20 text-red-300 border border-red-500/30',
    text: 'text-red-300',
  },
  WARN: {
    badge: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    text: 'text-amber-300',
  },
  INFO: {
    badge: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
    text: 'text-emerald-200',
  },
  RAW: {
    badge: 'bg-gray-700 text-gray-300 border border-gray-600',
    text: 'text-gray-200',
  },
};

export default function DatabaseLogs({
  databaseId,
  databaseName,
  status,
  isVisible = true,
}: DatabaseLogsProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [reconnectKey, setReconnectKey] = useState(0);

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const [isAtBottom, setIsAtBottom] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const nextUidRef = useRef(1);

  const eventSourceRef = useRef<EventSource | null>(null);
  const intentionalCloseRef = useRef(false);
  const lastActivityAtRef = useRef<number>(Date.now());
  const isVisibleRef = useRef<boolean>(isVisible);

  const isFailed = status === 'FAILED';
  const isLiveEligible = status === 'RUNNING' || status === 'CREATING';

  const triggerIdleTimeout = useCallback(() => {
    intentionalCloseRef.current = true;
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setConnectionState('timeout');
    setStatusNote(
      `Luồng log đã tự động ngắt sau ${IDLE_TIMEOUT_MINUTES} phút không tương tác. Nhấn "Kết nối lại" để tiếp tục theo dõi.`
    );
  }, []);

  useEffect(() => {
    if (isFailed) {
      setLogs([]);
      setConnectionState('ended');
      setStatusNote(null);
      return;
    }

    setLogs([]);
    setConnectionState('connecting');
    setStatusNote(null);
    lastActivityAtRef.current = Date.now();
    intentionalCloseRef.current = false;

    const streamUrl = databaseApi.getLogStreamUrl(databaseId, MAX_DISPLAY_LINES);
    const eventSource = new EventSource(streamUrl, { withCredentials: true });
    eventSourceRef.current = eventSource;

    eventSource.addEventListener('connected', (event) => {
      lastActivityAtRef.current = Date.now();
      try {
        const data = JSON.parse((event as MessageEvent).data) as { live?: boolean };
        setConnectionState(data.live ? 'live' : 'ended');
        setStatusNote(
          data.live
            ? null
            : `Container đang dừng — hiển thị tối đa ${MAX_DISPLAY_LINES} dòng log gần nhất.`
        );
      } catch {
        setConnectionState('live');
      }
    });

    eventSource.addEventListener('log', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent).data) as DatabaseLogLine;
        const entry: LogEntry = { ...parsed, uid: nextUidRef.current++ };
        setLogs((prev) => {
          const next = [...prev, entry];
          return next.length > MAX_DISPLAY_LINES
            ? next.slice(next.length - MAX_DISPLAY_LINES)
            : next;
        });
      } catch {
        // Bỏ qua frame không đúng định dạng JSON
      }
    });

    eventSource.addEventListener('eof', (event) => {
      intentionalCloseRef.current = true;
      try {
        const data = JSON.parse((event as MessageEvent).data) as { message?: string };
        setStatusNote(data.message || 'Luồng log đã kết thúc.');
      } catch {
        setStatusNote('Luồng log đã kết thúc.');
      }
      setConnectionState('ended');
      eventSource.close();
      eventSourceRef.current = null;
    });

    eventSource.addEventListener('log_error', (event) => {
      intentionalCloseRef.current = true;
      try {
        const data = JSON.parse((event as MessageEvent).data) as { message?: string };
        setStatusNote(data.message || 'Không thể tiếp tục đọc log từ container.');
      } catch {
        setStatusNote('Không thể tiếp tục đọc log từ container.');
      }
      setConnectionState('error');
      eventSource.close();
      eventSourceRef.current = null;
    });

    eventSource.onerror = () => {
      if (intentionalCloseRef.current) return;
      setConnectionState('error');
      setStatusNote('Kết nối luồng log bị gián đoạn. Nhấn "Kết nối lại" để tiếp tục xem.');
      eventSource.close();
      eventSourceRef.current = null;
    };

    return () => {
      intentionalCloseRef.current = true;
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [databaseId, isFailed, isLiveEligible, reconnectKey]);

  useEffect(() => {
    isVisibleRef.current = isVisible;
    if (isVisible && connectionState === 'live') {
      if (Date.now() - lastActivityAtRef.current >= IDLE_TIMEOUT_MS) {
        triggerIdleTimeout();
      } else {
        lastActivityAtRef.current = Date.now();
      }
    }
  }, [isVisible, connectionState, triggerIdleTimeout]);

  useEffect(() => {
    if (connectionState !== 'live') return;

    const markActive = () => {
      if (!isVisibleRef.current || document.hidden) return;
      const now = Date.now();
      if (now - lastActivityAtRef.current >= ACTIVITY_THROTTLE_MS) {
        lastActivityAtRef.current = now;
      }
    };

    const checkIdle = () => {
      if (Date.now() - lastActivityAtRef.current >= IDLE_TIMEOUT_MS) {
        triggerIdleTimeout();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && isVisibleRef.current) {
        if (Date.now() - lastActivityAtRef.current >= IDLE_TIMEOUT_MS) {
          triggerIdleTimeout();
        } else {
          lastActivityAtRef.current = Date.now();
        }
      }
    };

    const events: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'wheel',
      'scroll',
      'touchstart',
    ];
    events.forEach((evt) => window.addEventListener(evt, markActive, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const timer = window.setInterval(checkIdle, IDLE_CHECK_INTERVAL_MS);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, markActive));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(timer);
    };
  }, [connectionState, triggerIdleTimeout]);

  const filteredLogs = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return logs.filter((entry) => {
      const matchLevel = levelFilter === 'ALL' || entry.level === levelFilter;
      const matchKeyword =
        !keyword ||
        entry.message.toLowerCase().includes(keyword) ||
        (entry.timestamp?.toLowerCase().includes(keyword) ?? false);
      return matchLevel && matchKeyword;
    });
  }, [logs, search, levelFilter]);

  useEffect(() => {
    if (!isAtBottom || !isVisible) return;
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [filteredLogs, isAtBottom, isVisible]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    lastActivityAtRef.current = Date.now();
    const distanceToBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    setIsAtBottom(distanceToBottom < 28);
  };

  const scrollToBottom = () => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
    setIsAtBottom(true);
  };

  const handleCopy = async () => {
    if (filteredLogs.length === 0) return;
    const text = filteredLogs
      .map((line) =>
        `${line.timestamp ? `[${line.timestamp}] ` : ''}[${line.level}] ${line.message}`
      )
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), UI_CONFIG.COPY_FEEDBACK_MS);
  };

  const handleDownload = async () => {
    if (downloading || isFailed) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const { blob, filename } = await databaseApi.downloadDatabaseLogs(
        databaseId,
        DOWNLOAD_LINES
      );
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename || `${databaseName}.log`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setDownloadError('Không thể tải file log. Vui lòng kiểm tra trạng thái Docker Engine.');
    } finally {
      setDownloading(false);
    }
  };

  if (isFailed) {
    return (
      <section className="p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Không có log container cho database này</p>
            <p className="mt-1 text-xs text-red-600">
              Container đã được tự động gỡ bỏ sau khi khởi tạo thất bại. Bạn có thể kiểm tra chi tiết nguyên nhân trong mục Nhật ký hoạt động.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="p-6 space-y-3">
      {/* Thanh trạng thái & thao tác */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {connectionState === 'live' && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-900">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              LIVE
            </span>
          )}
          {connectionState === 'connecting' && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Đang kết nối luồng log...
            </span>
          )}
          {connectionState === 'ended' && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600">
              <span className="w-2 h-2 rounded-full bg-gray-400" />
              SNAPSHOT
            </span>
          )}
          {connectionState === 'timeout' && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              TẠM DỪNG (TIMEOUT)
            </span>
          )}
          {connectionState === 'error' && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-600">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              MẤT KẾT NỐI
            </span>
          )}

          <span className="text-xs text-gray-400">
            {filteredLogs.length} / {logs.length} dòng (tối đa {MAX_DISPLAY_LINES})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(connectionState === 'error' ||
            connectionState === 'timeout' ||
            connectionState === 'ended') && (
            <button
              type="button"
              onClick={() => setReconnectKey((prev) => prev + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {connectionState === 'ended' ? 'Tải lại' : 'Kết nối lại'}
            </button>
          )}

          <button
            type="button"
            disabled={filteredLogs.length === 0}
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied ? 'Đã copy' : 'Copy'}
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50 transition"
            title={`Tải tối đa ${DOWNLOAD_LINES} dòng log gần nhất`}
          >
            {downloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            {downloading ? 'Đang tải...' : 'Tải file .log'}
          </button>
        </div>
      </div>

      {/* Bộ lọc tìm kiếm & mức độ */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Lọc log theo từ khóa..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs">
          {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-2.5 py-1 rounded-md font-medium transition ${
                levelFilter === lvl
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {lvl === 'ALL' ? 'Tất cả' : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Thông báo trạng thái / lỗi tải file */}
      {(statusNote || downloadError) && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2 ${
            downloadError || connectionState === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : connectionState === 'timeout'
                ? 'border-amber-200 bg-amber-50 text-amber-800'
                : 'border-gray-200 bg-gray-50 text-gray-600'
          }`}
        >
          <span>{downloadError || statusNote}</span>
          {downloadError && (
            <button
              type="button"
              onClick={() => setDownloadError(null)}
              className="underline font-medium shrink-0"
            >
              Đóng
            </button>
          )}
        </div>
      )}

      {/* Khung terminal hiển thị log */}
      <div className="relative">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          role="log"
          aria-live="polite"
          className="bg-gray-950 rounded-lg p-4 font-mono text-xs h-96 overflow-y-auto space-y-1.5 border border-gray-800"
        >
          {filteredLogs.length === 0 ? (
            <div className="text-gray-500 py-8 text-center">
              {connectionState === 'connecting'
                ? 'Đang tải log từ container...'
                : logs.length === 0
                  ? 'Chưa có dòng log nào.'
                  : 'Không có dòng log nào khớp bộ lọc.'}
            </div>
          ) : (
            filteredLogs.map((line) => {
              const style = LEVEL_STYLES[line.level] ?? LEVEL_STYLES.RAW;
              return (
                <div
                  key={line.uid}
                  className="flex items-start gap-2 leading-5 whitespace-pre-wrap break-all"
                >
                  {line.timestamp && (
                    <span className="text-gray-500 shrink-0 select-none">
                      {line.timestamp}
                    </span>
                  )}
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-semibold shrink-0 mt-0.5 ${style.badge}`}
                  >
                    {line.level}
                  </span>
                  <span className={style.text}>{line.message}</span>
                </div>
              );
            })
          )}

          {connectionState === 'live' && (
            <div className="text-gray-500 pt-1">— đang lắng nghe log mới —</div>
          )}
        </div>

        {!isAtBottom && filteredLogs.length > 0 && (
          <button
            type="button"
            onClick={scrollToBottom}
            className="absolute bottom-3 right-4 inline-flex items-center gap-1 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 shadow-lg transition"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            Xuống mới nhất
          </button>
        )}
      </div>
    </section>
  );
}
