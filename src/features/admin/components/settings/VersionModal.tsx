import { useEffect, useRef, useState } from 'react';
import { AlertCircle, X, Loader2 } from 'lucide-react';
import type { DatabaseVersion, TypeDatabase } from '../../types/dbConfig';

interface VersionModalProps {
  open: boolean;
  typeDb: TypeDatabase | null;
  editingItem: DatabaseVersion | null;
  backendError: string | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (versionDatabase: string) => void;
}

export default function VersionModal({
  open,
  typeDb,
  editingItem,
  backendError,
  submitting = false,
  onClose,
  onSubmit,
}: VersionModalProps) {
  const versionInputRef = useRef<HTMLInputElement>(null);
  const [versionName, setVersionName] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setVersionName(editingItem?.versionDatabase ?? '');
      setLocalError(null);
      requestAnimationFrame(() => versionInputRef.current?.focus());
    }
  }, [open, editingItem]);

  if (!open || !typeDb) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = versionName.trim();

    if (!trimmed) {
      setLocalError('Tên phiên bản không được để trống.');
      return;
    }
    if (trimmed.length > 20) {
      setLocalError('Tên phiên bản tối đa 20 ký tự.');
      return;
    }

    setLocalError(null);
    onSubmit(trimmed);
  };

  const displayError = localError || backendError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">
            {editingItem ? 'Cập nhật phiên bản' : 'Thêm phiên bản mới'}
          </h3>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            {displayError && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Loại Database
              </label>
              <input
                type="text"
                value={`${typeDb.name} (Port ${typeDb.port})`}
                disabled
                className="w-full px-3 py-2 border border-gray-200 bg-gray-100 text-gray-500 rounded-lg text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phiên bản (`version_database`) <span className="text-red-500">*</span>
              </label>
              <input
                ref={versionInputRef}
                type="text"
                maxLength={20}
                placeholder="VD: 8.0, 16.4, 2022-latest..."
                value={versionName}
                onChange={(e) => {
                  setVersionName(e.target.value);
                  setLocalError(null);
                }}
                disabled={submitting}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50"
              />
              <p className="text-xs text-gray-500 mt-1">
                Tối đa 20 ký tự. Nên khớp với tag Docker image tương ứng.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-gray-50 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting
                ? 'Đang lưu...'
                : editingItem
                ? 'Cập nhật'
                : 'Thêm mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}