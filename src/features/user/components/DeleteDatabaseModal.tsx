import { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, Loader2, Mail, Trash2 } from 'lucide-react';
import {
  deleteDatabase,
  requestDeleteDatabaseOtp,
  type DeleteDatabaseOtpResponse,
} from '../api/databaseApi';

type DeleteDatabaseModalProps = {
  isOpen: boolean;
  databaseId?: number | string | null;
  databaseName: string;
  databaseStatus?: string;
  onCancel: () => void;
  onDeleted: () => void;
};

function parseDatabaseId(id?: number | string | null): number | null {
  if (typeof id === 'number') {
    return Number.isInteger(id) && id > 0 ? id : null;
  }
  if (typeof id === 'string') {
    const trimmed = id.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export default function DeleteDatabaseModal({
  isOpen,
  databaseId,
  databaseName,
  databaseStatus,
  onCancel,
  onDeleted,
}: DeleteDatabaseModalProps) {
  const [confirmation, setConfirmation] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'confirm' | 'otp'>('confirm');
  const [otpInfo, setOtpInfo] = useState<DeleteDatabaseOtpResponse | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFailedDb = databaseStatus === 'FAILED';
  const validDatabaseId = parseDatabaseId(databaseId);
  const hasValidId = validDatabaseId !== null;

  useEffect(() => {
    if (isOpen) {
      setConfirmation('');
      setOtp('');
      setStep('confirm');
      setOtpInfo(null);
      setCooldown(0);
      setError(null);
    }
  }, [isOpen, databaseId]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSendingOtp && !isDeleting) onCancel();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, isSendingOtp, isDeleting, onCancel]);

  if (!isOpen) return null;

  const isNameMatched = confirmation === databaseName;
  const isBusy = isSendingOtp || isDeleting;

  const handleSendOtp = async () => {
    setError(null);
    if (validDatabaseId === null) {
      setError('Không xác định được ID database hợp lệ. Vui lòng đóng modal và thử lại.');
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await requestDeleteDatabaseOtp(validDatabaseId);
      setOtpInfo(res);
      setCooldown(res.cooldownSeconds);
      if (!res.requiresOtp) {
        setIsDeleting(true);
        await deleteDatabase(validDatabaseId);
        onDeleted();
        return;
      }
      setStep('otp');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể gửi mã OTP. Vui lòng thử lại.';
      setError(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleConfirmDelete = async () => {
    setError(null);
    if (validDatabaseId === null) {
      setError('Không xác định được ID database hợp lệ. Vui lòng đóng modal và thử lại.');
      return;
    }

    setIsDeleting(true);
    try {
      await deleteDatabase(validDatabaseId, otp.trim());
      onDeleted();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Xóa database thất bại. Vui lòng kiểm tra lại mã OTP.';
      setError(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/60 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isBusy) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-db-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
      >
        <div className="p-6">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-7 w-7 text-red-600" />
          </div>

          <div className="text-center">
            <h2 id="delete-db-title" className="text-lg font-semibold text-gray-900">
              {step === 'confirm' ? 'Xác nhận xóa database?' : 'Nhập mã OTP xác nhận'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              {step === 'confirm' ? (
                <>
                  Bạn đang chuẩn bị xóa database{' '}
                  <span className="font-semibold text-gray-900">{databaseName}</span>.
                  Thao tác này sẽ gỡ container cùng toàn bộ dữ liệu và không thể khôi phục.
                </>
              ) : (
                <>
                  Mã OTP 6 chữ số đã được gửi tới{' '}
                  <span className="font-semibold text-gray-900">{otpInfo?.maskedEmail}</span>{' '}
                  (hiệu lực {otpInfo?.expirationMinutes ?? 5} phút).
                </>
              )}
            </p>
          </div>

          {!hasValidId && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Thiếu hoặc sai ID database (nhận được: {String(databaseId)}). Vui lòng kiểm tra lại props truyền từ trang gọi modal.
              </span>
            </div>
          )}

          {step === 'confirm' ? (
            <>
              <div className="mt-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Cảnh báo: thao tác nguy hiểm</p>
                  <p className="mt-1 text-xs leading-5 text-red-700">
                    {isFailedDb
                      ? 'Database đang ở trạng thái FAILED, có thể xóa trực tiếp để dọn tài nguyên.'
                      : 'Hãy chắc chắn bạn đã sao lưu dữ liệu. Bước tiếp theo sẽ gửi OTP qua email.'}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="delete-db-confirmation" className="mb-2 block text-sm font-medium text-gray-700">
                  Nhập chính xác tên database để xác nhận
                </label>
                <div className="mb-2 rounded-lg bg-gray-100 px-3 py-2 font-mono text-sm text-gray-800">
                  {databaseName}
                </div>
                <input
                  id="delete-db-confirmation"
                  autoFocus
                  type="text"
                  disabled={isBusy}
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  placeholder="Nhập tên database tại đây"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </>
          ) : (
            <div className="mt-5 space-y-3">
              <label htmlFor="delete-db-otp" className="block text-sm font-medium text-gray-700">
                Mã OTP (6 chữ số)
              </label>
              <input
                id="delete-db-otp"
                autoFocus
                type="text"
                inputMode="numeric"
                maxLength={6}
                disabled={isBusy}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-center font-mono text-lg tracking-[0.4em] outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
              <div className="flex items-center justify-between text-xs text-gray-500">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setStep('confirm');
                    setError(null);
                  }}
                  className="hover:text-gray-800 underline"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0 || isBusy || !hasValidId}
                  onClick={handleSendOtp}
                  className="font-medium text-red-600 hover:text-red-700 disabled:text-gray-400"
                >
                  {cooldown > 0 ? `Gửi lại sau ${cooldown}s` : 'Gửi lại mã OTP'}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <footer className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            Hủy xóa
          </button>

          {step === 'confirm' ? (
            <button
              type="button"
              disabled={!isNameMatched || isBusy || !hasValidId}
              onClick={handleSendOtp}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSendingOtp ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              {isSendingOtp ? 'Đang gửi OTP...' : isFailedDb ? 'Xóa database' : 'Gửi mã OTP'}
            </button>
          ) : (
            <button
              type="button"
              disabled={otp.length !== 6 || isBusy || !hasValidId}
              onClick={handleConfirmDelete}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}
