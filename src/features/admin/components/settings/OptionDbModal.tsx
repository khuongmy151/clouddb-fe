import { useEffect, useRef, useState } from 'react';
import { AlertCircle, X, Loader2 } from 'lucide-react';
import type {
  OptionDatabase,
  OptionDatabasePayload,
  TypeDatabase,
} from '../../types/dbConfig';

interface OptionDbModalProps {
  open: boolean;
  typeDb: TypeDatabase | null;
  editingItem: OptionDatabase | null;
  backendError: string | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: Omit<OptionDatabasePayload, 'idTypeDB'>) => void;
}

export default function OptionDbModal({
  open,
  typeDb,
  editingItem,
  backendError,
  submitting = false,
  onClose,
  onSubmit,
}: OptionDbModalProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [cpu, setCpu] = useState('');
  const [ram, setRam] = useState('');
  const [storage, setStorage] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(editingItem?.name ?? '');
      setCpu(editingItem ? String(editingItem.cpu) : '1');
      setRam(editingItem ? String(editingItem.ram) : '2');
      setStorage(editingItem ? String(editingItem.storage) : '20');
      setLocalError(null);
      requestAnimationFrame(() => nameInputRef.current?.focus());
    }
  }, [open, editingItem]);

  if (!open || !typeDb) return null;

  // Hàm chặn ký tự không hợp lệ khi gõ (chặn -, +, e, E)
  const handleKeyDownNumber = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['-', '+', 'e', 'E'].includes(e.key)) {
      e.preventDefault();
    }
  };

  // Hàm xử lý onChange chung cho các input số (chặn giá trị âm)
  const handleNumberChange = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    // Nếu người dùng gõ số âm (bắt đầu bằng dấu -) thì bỏ qua
    if (value !== '' && Number(value) < 0) return;
    setter(value);
    setLocalError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const cpuNum = parseFloat(cpu);
    const ramNum = parseFloat(ram);
    const storageNum = parseFloat(storage);

    if (!trimmedName) {
      setLocalError('Tên gói cấu hình không được để trống.');
      return;
    }
    if (trimmedName.length > 50) {
      setLocalError('Tên gói cấu hình tối đa 50 ký tự.');
      return;
    }
    // Validate theo giới hạn tối thiểu (khớp với khuyến nghị của BE)
    if (Number.isNaN(cpuNum) || cpuNum < 0.1) {
      setLocalError('CPU phải là số lớn hơn hoặc bằng 0.1.');
      return;
    }
    if (Number.isNaN(ramNum) || ramNum < 0.5) {
      setLocalError('RAM phải là số lớn hơn hoặc bằng 0.5.');
      return;
    }
    if (Number.isNaN(storageNum) || storageNum < 1) {
      setLocalError('Dung lượng lưu trữ (Storage) phải là số lớn hơn hoặc bằng 1.');
      return;
    }

    setLocalError(null);
    onSubmit({
      name: trimmedName,
      cpu: cpuNum,
      ram: ramNum,
      storage: storageNum,
    });
  };

  const displayError = localError || backendError;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">
            {editingItem ? 'Cập nhật gói cấu hình' : 'Thêm gói cấu hình mới'}
          </h3>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thêm noValidate để tắt thông báo mặc định (tiếng Anh) của trình duyệt */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="p-5 space-y-4">
            {displayError && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Áp dụng cho loại Database
              </label>
              <input
                type="text"
                value={typeDb.name}
                disabled
                className="w-full px-3 py-2 border border-gray-200 bg-gray-100 text-gray-500 rounded-lg text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên gói <span className="text-red-500">*</span>
              </label>
              <input
                ref={nameInputRef}
                type="text"
                maxLength={50}
                placeholder="VD: Basic, Standard, Production..."
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setLocalError(null);
                }}
                disabled={submitting}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  CPU (vCPU)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={cpu}
                  onChange={(e) => handleNumberChange(e.target.value, setCpu)}
                  onKeyDown={handleKeyDownNumber}
                  disabled={submitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  RAM (GB)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={ram}
                  onChange={(e) => handleNumberChange(e.target.value, setRam)}
                  onKeyDown={handleKeyDownNumber}
                  disabled={submitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Storage (GB)
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={storage}
                  onChange={(e) => handleNumberChange(e.target.value, setStorage)}
                  onKeyDown={handleKeyDownNumber}
                  disabled={submitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50"
                />
              </div>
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