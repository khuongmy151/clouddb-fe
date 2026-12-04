import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, AlertCircle, X, Loader2 } from 'lucide-react';
import type { TypeDatabase, TypeDatabasePayload } from '../../types/dbConfig';

interface TypeDbModalProps {
  open: boolean;
  editingItem: TypeDatabase | null;
  backendError: string | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: TypeDatabasePayload) => void;
}

export default function TypeDbModal({
  open,
  editingItem,
  backendError,
  submitting = false,
  onClose,
  onSubmit,
}: TypeDbModalProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [port, setPort] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(editingItem?.name ?? '');
      setPort(editingItem ? String(editingItem.port) : '');
      setLocalError(null);
      requestAnimationFrame(() => nameInputRef.current?.focus());
    }
  }, [open, editingItem]);

  if (!open) return null;

  const parsedPort = Number(port);
  const isPortChanged =
    Boolean(editingItem) &&
    port.trim() !== '' &&
    !Number.isNaN(parsedPort) &&
    parsedPort !== editingItem?.port;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();

    if (!trimmedName) {
      setLocalError('Tên loại database không được để trống.');
      return;
    }
    if (trimmedName.length > 50) {
      setLocalError('Tên loại database tối đa 50 ký tự.');
      return;
    }
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      setLocalError('Port phải là số nguyên hợp lệ trong khoảng 1 – 65535.');
      return;
    }

    setLocalError(null);
    onSubmit({ name: trimmedName, port: parsedPort });
  };

  const displayError = localError || backendError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">
            {editingItem ? 'Chỉnh sửa loại Database' : 'Thêm loại Database mới'}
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
                Tên loại Database <span className="text-red-500">*</span>
              </label>
              <input
                ref={nameInputRef}
                type="text"
                maxLength={50}
                placeholder="VD: MySQL, PostgreSQL, Redis..."
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setLocalError(null);
                }}
                disabled={submitting}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Port mặc định <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={65535}
                placeholder="VD: 3306, 5432..."
                value={port}
                onChange={(e) => {
                  setPort(e.target.value);
                  setLocalError(null);
                }}
                disabled={submitting}
                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 outline-none disabled:bg-gray-50 ${
                  isPortChanged
                    ? 'border-amber-400 focus:ring-amber-400'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              <p className="text-xs text-gray-500 mt-1">
                Cổng mặc định bên trong container (VD: 3306, 5432). Số nguyên từ 1 đến 65535.
              </p>
            </div>

            {isPortChanged && (
              <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <p className="font-semibold">
                    Cảnh báo thay đổi Port ({editingItem?.port} → {parsedPort})
                  </p>
                  <p className="mt-0.5">
                    {editingItem && editingItem.dbCount > 0
                      ? `Hiện đang có ${editingItem.dbCount} database liên kết với loại này. Thay đổi port mặc định có thể gây lỗi kết nối hoặc bị backend từ chối.`
                      : 'Thay đổi port mặc định ảnh hưởng trực tiếp tới cấu hình cấp phát container. Backend sẽ kiểm tra xung đột trước khi lưu.'}
                  </p>
                </div>
              </div>
            )}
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