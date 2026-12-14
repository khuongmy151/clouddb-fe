import { AlertTriangle, Loader2, RotateCcw, X } from 'lucide-react';

type RestoreBackupModalProps = {
  isOpen: boolean;
  databaseName: string;
  backupFileName: string;
  isRestoring?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function RestoreBackupModal({
  isOpen,
  databaseName,
  backupFileName,
  isRestoring = false,
  error = null,
  onCancel,
  onConfirm,
}: RestoreBackupModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-gray-900">
              Xác nhận phục hồi dữ liệu
            </h3>
          </div>
          <button
            type="button"
            disabled={isRestoring}
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm text-gray-600">
          <p>
            Bạn có chắc muốn phục hồi dịch vụ{' '}
            <strong className="text-gray-900">{databaseName}</strong> từ bản sao lưu:
          </p>

          <div className="rounded-lg bg-gray-50 border border-gray-200 px-3 py-2 font-mono text-xs text-gray-800 break-all">
            {backupFileName}
          </div>

          <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 space-y-1">
            <p className="font-semibold">Lưu ý quan trọng:</p>
            <p>
              Thao tác này sẽ <strong>ghi đè toàn bộ các database bên trong dịch vụ này</strong> về đúng thời điểm của bản sao lưu. Dữ liệu phát sinh sau thời điểm đó sẽ bị mất.
            </p>
            <p>
              Nếu chỉ cần khôi phục một bảng hoặc database lẻ, hãy dùng nút <strong>Tải xuống</strong> để trích xuất thủ công.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 bg-gray-50 border-t border-gray-200">
          <button
            type="button"
            disabled={isRestoring}
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={isRestoring}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isRestoring ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
            {isRestoring ? 'Đang phục hồi...' : 'Xác nhận phục hồi'}
          </button>
        </div>
      </div>
    </div>
  );
}