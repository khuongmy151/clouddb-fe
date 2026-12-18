import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Lock, X } from 'lucide-react';
import type { UserResponse } from '../../types/user';

const MAX_BAN_REASON_LENGTH = 255;

interface BanUserModalProps {
  user: UserResponse | null;
  error?: string | null;
  submitting?: boolean;
  onClose: () => void;
  onConfirm: (banReason: string) => Promise<void> | void;
}

export default function BanUserModal({
  user,
  error,
  submitting = false,
  onClose,
  onConfirm,
}: BanUserModalProps) {
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const backdropMouseDownRef = useRef(false);

  useEffect(() => {
    if (!user) return;
    setReason('');
    setValidationError(null);
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, submitting, onClose]);

  if (!user) return null;

  const trimmedLength = reason.trim().length;
  const displayError = validationError || error || null;

  const handleBackdropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    backdropMouseDownRef.current = e.target === e.currentTarget;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const startedOnBackdrop = backdropMouseDownRef.current && e.target === e.currentTarget;
    backdropMouseDownRef.current = false;
    if (startedOnBackdrop && !submitting) {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setValidationError('Vui lòng nhập lý do khóa tài khoản.');
      return;
    }
    if (trimmed.length > MAX_BAN_REASON_LENGTH) {
      setValidationError(`Lý do khóa không được vượt quá ${MAX_BAN_REASON_LENGTH} ký tự.`);
      return;
    }

    setValidationError(null);
    await onConfirm(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ban-user-modal-title"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5 text-amber-600">
            <Lock className="w-5 h-5" />
            <h3 id="ban-user-modal-title" className="font-semibold text-gray-900">
              Khóa tài khoản người dùng
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg disabled:opacity-50"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm space-y-1">
              <div className="font-medium text-gray-900">{user.username}</div>
              <div className="text-gray-600">{user.fullname}</div>
              <div className="text-gray-500 text-xs">{user.email}</div>
            </div>

            <div>
              <label
                htmlFor="ban-reason-input"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Lý do khóa <span className="text-red-500">*</span>
              </label>
              <textarea
                id="ban-reason-input"
                rows={3}
                maxLength={MAX_BAN_REASON_LENGTH}
                value={reason}
                disabled={submitting}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Nhập lý do khóa tài khoản..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none disabled:bg-gray-100 resize-none"
              />
              <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
                <span>Tài khoản sẽ bị chặn truy cập sau khi khóa.</span>
                <span className={reason.length >= MAX_BAN_REASON_LENGTH ? 'text-amber-600 font-medium' : ''}>
                  {reason.length}/{MAX_BAN_REASON_LENGTH}
                </span>
              </div>
            </div>

            {displayError && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            {trimmedLength === 0 && (
              <p className="sr-only">Lý do khóa là bắt buộc</p>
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
              disabled={submitting || trimmedLength === 0}
              className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg disabled:opacity-50"
            >
              {submitting ? 'Đang khóa...' : 'Xác nhận khóa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}