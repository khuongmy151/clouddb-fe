import { useCallback, useEffect, useState } from 'react';
import {
    AlertCircle,
    CheckCircle2,
    Download,
    Loader2,
    RefreshCw,
    RotateCcw,
} from 'lucide-react';
import { backupApi, type BackupItem } from '../api/backupApi';
import type { DatabaseStatus } from '../api/databaseApi';
import { getErrorMessage } from '../../admin/api/dbConfigApi';
import { formatDateTime } from '../../../core/utils/date';
import RestoreBackupModal from './RestoreBackupModal';

type DatabaseBackupsProps = {
    databaseId: number;
    databaseName: string;
    status: DatabaseStatus;
};

function formatBackupSize(sizeMb: number | null): string {
    if (sizeMb == null) return '—';
    if (sizeMb === 0) return '< 0.01 MB'; // cho các bản cũ đã lỡ lưu 0.00 trước đó
    if (sizeMb < 1) {
        const kb = sizeMb * 1024;
        return kb < 1 ? '< 1 KB' : `${kb.toFixed(1)} KB`;
    }
    if (sizeMb >= 1024) {
        return `${(sizeMb / 1024).toFixed(2)} GB`;
    }
    return `${sizeMb.toFixed(2)} MB`;
}

export default function DatabaseBackups({
    databaseId,
    databaseName,
    status,
}: DatabaseBackupsProps) {
    const [backups, setBackups] = useState<BackupItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [downloadingId, setDownloadingId] = useState<number | null>(null);
    const [selectedBackup, setSelectedBackup] = useState<BackupItem | null>(null);
    const [restoring, setRestoring] = useState(false);
    const [restoreError, setRestoreError] = useState<string | null>(null);

    const canRestore = status === 'RUNNING';

    const fetchBackups = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const list = await backupApi.getBackups(databaseId);
            setBackups(list);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, [databaseId]);

    useEffect(() => {
        fetchBackups();
    }, [fetchBackups]);

    const handleDownload = async (backup: BackupItem) => {
        if (downloadingId !== null) return;
        setDownloadingId(backup.id);
        setNotice(null);

        try {
            const { blob, filename } = await backupApi.downloadBackup(
                databaseId,
                backup.id,
                backup.fileName
            );
            const url = window.URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = filename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setNotice({ type: 'error', text: getErrorMessage(err) });
        } finally {
            setDownloadingId(null);
        }
    };

    const handleConfirmRestore = async () => {
        if (!selectedBackup || restoring) return;
        setRestoring(true);
        setRestoreError(null);
        setNotice(null);

        try {
            await backupApi.restoreBackup(databaseId, selectedBackup.id);
            const restoredFile = selectedBackup.fileName;
            setSelectedBackup(null);
            setNotice({
                type: 'success',
                text: `Đã phục hồi thành công toàn bộ dữ liệu từ bản sao lưu "${restoredFile}".`,
            });
        } catch (err) {
            setRestoreError(getErrorMessage(err));
        } finally {
            setRestoring(false);
        }
    };

    return (
        <div className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold text-gray-900">Danh sách Backup</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Các bản sao lưu tự động hàng ngày của toàn bộ dịch vụ database
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchBackups}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    Làm mới
                </button>
            </div>

            {!canRestore && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                        Database cần ở trạng thái <strong>RUNNING</strong> để thực hiện phục hồi. Bạn vẫn có thể tải file sao lưu về máy.
                    </span>
                </div>
            )}

            {notice && (
                <div
                    className={`rounded-lg border px-4 py-2.5 text-xs flex items-center justify-between gap-2 ${notice.type === 'success'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        {notice.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                            <AlertCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span>{notice.text}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setNotice(null)}
                        className="underline font-medium shrink-0"
                    >
                        Đóng
                    </button>
                </div>
            )}

            {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-gray-500 border border-gray-200 rounded-lg">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    Đang tải danh sách sao lưu...
                </div>
            ) : error ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center space-y-3">
                    <div className="inline-flex items-center gap-2 text-sm text-red-700">
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                    </div>
                    <div>
                        <button
                            type="button"
                            onClick={fetchBackups}
                            className="px-3 py-1.5 text-xs font-medium bg-white border border-red-200 text-red-700 rounded-lg hover:bg-red-100"
                        >
                            Thử lại
                        </button>
                    </div>
                </div>
            ) : backups.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-500 border border-gray-200 rounded-lg">
                    Chưa có bản sao lưu nào cho database này. Hệ thống sẽ tự động sao lưu theo lịch hàng ngày.
                </div>
            ) : (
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
                                        {formatDateTime(backup.createdAt)}
                                    </td>
                                    <td className="px-4 py-3.5 text-gray-900 font-medium break-all">
                                        {backup.fileName}
                                    </td>
                                    <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                                        {backup.status === 'SUCCESS' ? formatBackupSize(backup.fileSizeMb) : '—'}
                                    </td>
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                        <span
                                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${backup.status === 'SUCCESS'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-red-100 text-red-700'
                                                }`}
                                        >
                                            {backup.status === 'SUCCESS' ? 'Thành công' : 'Thất bại'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                        {backup.status === 'SUCCESS' && (
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    disabled={!canRestore}
                                                    onClick={() => {
                                                        setRestoreError(null);
                                                        setSelectedBackup(backup);
                                                    }}
                                                    title={
                                                        canRestore
                                                            ? 'Phục hồi toàn bộ database về thời điểm này'
                                                            : 'Khởi chạy database trước khi phục hồi'
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                                                >
                                                    <RotateCcw className="w-3.5 h-3.5" />
                                                    Phục hồi
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={downloadingId !== null}
                                                    onClick={() => handleDownload(backup)}
                                                    className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
                                                    title="Tải xuống file sao lưu"
                                                >
                                                    {downloadingId === backup.id ? (
                                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                    ) : (
                                                        <Download className="w-3.5 h-3.5" />
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <RestoreBackupModal
                isOpen={selectedBackup !== null}
                databaseName={databaseName}
                backupFileName={selectedBackup?.fileName || ''}
                isRestoring={restoring}
                error={restoreError}
                onCancel={() => {
                    if (restoring) return;
                    setSelectedBackup(null);
                    setRestoreError(null);
                }}
                onConfirm={handleConfirmRestore}
            />
        </div>
    );
}