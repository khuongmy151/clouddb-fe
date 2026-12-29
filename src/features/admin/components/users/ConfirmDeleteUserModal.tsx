import { useEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, Loader2, Mail, Trash2, X } from 'lucide-react';
import type { DeleteUserOtpResponse, UserResponse } from '../../types/user';
import { userApi } from '../../api/userApi';

interface ConfirmDeleteUserModalProps {
  user: UserResponse | null;
  onClose: () => void;
  onDeleted: (username: string) => Promise<void> | void;
}

export default function ConfirmDeleteUserModal({
  user,
  onClose,
  onDeleted,
}: ConfirmDeleteUserModalProps) {
  const backdropMouseDownRef = useRef(false);

  const [step, setStep] = useState<'confirm' | 'otp'>('confirm');
  const [otp, setOtp] = useState('');
  const [otpInfo, setOtpInfo] = useState<DeleteUserOtpResponse | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBusy = sendingOtp || deleting;

  useEffect(() => {
    if (user) {
      setStep('confirm');
      setOtp('');
      setOtpInfo(null);
      setCooldown(0);
      setError(null);
    }
  }, [user]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!user) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, isBusy, onClose]);

  if (!user) return null;

  const handleBackdropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    backdropMouseDownRef.current = e.target === e.currentTarget;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const startedOnBackdrop = backdropMouseDownRef.current && e.target === e.currentTarget;
    backdropMouseDownRef.current = false;
    if (startedOnBackdrop && !isBusy) {
      onClose();
    }
  };

  const handleRequestOtpOrDelete = async () => {
    setError(null);
    setSendingOtp(true);
    try {
      const res = await userApi.requestDeleteOtp(user.username);
      setOtpInfo(res);
      setCooldown(res.resendCooldownSeconds || 0);

      if (!res.otpRequired) {
        setDeleting(true);
        await userApi.deleteUser(user.username);
        await onDeleted(user.username);
        return;
      }

      setStep('otp');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể gửi mã OTP, vui lòng thử lại.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleConfirmWithOtp = async () => {
    setError(null);
    setDeleting(true);
    try {
      await userApi.deleteUser(user.username, otp.trim());
      await onDeleted(user.username);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Xóa người dùng thất bại, vui lòng kiểm tra OTP.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-user-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            <h3 id="confirm-delete-user-modal-title" className="font-semibold text-gray-900">
              {step === 'confirm' ? 'Xác nhận xóa người dùng' : 'Nhập mã OTP xác nhận'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg disabled:opacity-50"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {step === 'confirm' ? (
            <>
              <p className="text-sm text-gray-600 leading-relaxed">
                Hệ thống sẽ <strong>xóa mềm</strong> tài khoản (giữ lịch sử), nếu người dùng có lịch sử database sẽ gửi OTP tới email Admin để xác nhận và dọn container/volume.
              </p>

              <div className="rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm space-y-1">
                <div className="font-medium text-gray-900">{user.username}</div>
                <div className="text-gray-600">{user.fullname}</div>
                <div className="text-gray-500 text-xs">{user.email}</div>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600 leading-relaxed">
                Mã OTP 6 chữ số đã gửi tới{' '}
                <strong className="text-gray-900">{otpInfo?.maskedEmail}</strong>{' '}
                (hiệu lực {otpInfo?.expirationMinutes ?? 5} phút).
              </p>

              <div className="space-y-2">
                <label htmlFor="delete-user-otp" className="block text-sm font-medium text-gray-700">
                  Mã OTP xác nhận xóa <strong className="text-gray-900">{user.username}</strong>
                </label>
                <input
                  id="delete-user-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoFocus
                  disabled={isBusy}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-center font-mono text-lg tracking-[0.4em] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setStep('confirm');
                      setError(null);
                    }}
                    className="underline hover:text-gray-800"
                  >
                    Quay lại
                  </button>
                  <button
                    type="button"
                    disabled={cooldown > 0 || isBusy}
                    onClick={handleRequestOtpOrDelete}
                    className="font-medium text-red-600 hover:text-red-700 disabled:text-gray-400"
                  >
                    {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : 'Gửi lại mã OTP'}
                  </button>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-gray-50 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Hủy
          </button>

          {step === 'confirm' ? (
            <button
              type="button"
              onClick={handleRequestOtpOrDelete}
              disabled={isBusy}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50"
            >
              {sendingOtp || deleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
              {deleting ? 'Đang xóa...' : sendingOtp ? 'Đang kiểm tra...' : 'Tiếp tục / Gửi OTP'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmWithOtp}
              disabled={otp.length !== 6 || isBusy}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50"
            >
              {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
              <Trash2 className="w-4 h-4" />
              {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}