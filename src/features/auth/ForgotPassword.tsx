import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { authApi } from './api/authApi';
import { getErrorMessage } from '../admin/api/dbConfigApi';
import { UI_CONFIG } from '../../core/config/constants';

type Step = 'email' | 'otp' | 'reset' | 'done';

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await authApi.forgotPassword(trimmedEmail);
      setEmail(trimmedEmail);
      setOtp('');
      setCooldown(UI_CONFIG.OTP_RESEND_COOLDOWN_SECONDS);
      setInfo(res.message);
      setStep('otp');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      const res = await authApi.forgotPassword(email);
      setOtp('');
      setCooldown(UI_CONFIG.OTP_RESEND_COOLDOWN_SECONDS);
      setInfo(res.message);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== UI_CONFIG.OTP_LENGTH) {
      setError(`Mã OTP phải gồm đúng ${UI_CONFIG.OTP_LENGTH} chữ số.`);
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      await authApi.verifyResetOtp(email, otp);
      setStep('reset');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < UI_CONFIG.PASSWORD_MIN_LENGTH) {
      setError(`Mật khẩu mới phải có ít nhất ${UI_CONFIG.PASSWORD_MIN_LENGTH} ký tự.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await authApi.resetPassword(email, otp, newPassword);
      setStep('done');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-gray-200 shadow-sm p-8">
        {/* Header theo từng bước */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
            {step === 'email' && <Mail className="w-8 h-8 text-blue-600" />}
            {step === 'otp' && <ShieldCheck className="w-8 h-8 text-blue-600" />}
            {step === 'reset' && <KeyRound className="w-8 h-8 text-blue-600" />}
            {step === 'done' && <CheckCircle2 className="w-8 h-8 text-emerald-600" />}
          </div>

          <h2 className="text-xl font-bold text-gray-900">
            {step === 'email' && 'Quên mật khẩu'}
            {step === 'otp' && 'Nhập mã xác thực OTP'}
            {step === 'reset' && 'Đặt lại mật khẩu mới'}
            {step === 'done' && 'Đổi mật khẩu thành công'}
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            {step === 'email' &&
              'Nhập email tài khoản của bạn để nhận mã OTP 6 chữ số.'}
            {step === 'otp' && (
              <>
                Nhập mã OTP 6 chữ số đã được gửi tới{' '}
                <span className="font-medium text-gray-800">{email}</span>.
              </>
            )}
            {step === 'reset' && 'Tạo mật khẩu mới cho tài khoản của bạn.'}
            {step === 'done' &&
              'Mật khẩu đã được cập nhật. Bạn có thể đăng nhập bằng mật khẩu mới.'}
          </p>
        </div>

        {/* Thông báo lỗi / thành công */}
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && step === 'otp' && !error && (
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-700">
            {info}
          </div>
        )}

        {/* BƯỚC 1: Nhập email */}
        {step === 'email' && (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email của bạn"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg inline-flex items-center justify-center gap-2 transition"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Đang gửi mã...' : 'Gửi mã OTP'}
            </button>

            <div className="text-center">
              <Link to="/login" className="text-sm text-blue-600 hover:underline">
                Quay lại đăng nhập
              </Link>
            </div>
          </form>
        )}

        {/* BƯỚC 2: Nhập OTP 6 số */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mã OTP (6 chữ số)
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={UI_CONFIG.OTP_LENGTH}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="••••••"
                className="w-full px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== UI_CONFIG.OTP_LENGTH}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg inline-flex items-center justify-center gap-2 transition"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Đang xác thực...' : 'Xác nhận OTP'}
            </button>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setError(null);
                  setInfo(null);
                }}
                className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Đổi email
              </button>

              <button
                type="button"
                disabled={cooldown > 0 || resending}
                onClick={handleResendOtp}
                className="text-blue-600 hover:underline disabled:text-gray-400 disabled:no-underline"
              >
                {resending
                  ? 'Đang gửi...'
                  : cooldown > 0
                    ? `Gửi lại sau ${cooldown}s`
                    : 'Gửi lại mã OTP'}
              </button>
            </div>
          </form>
        )}

        {/* BƯỚC 3: Đặt mật khẩu mới */}
        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu mới
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Ít nhất 6 ký tự"
                  minLength={UI_CONFIG.PASSWORD_MIN_LENGTH}
                  className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Xác nhận mật khẩu mới
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                minLength={UI_CONFIG.PASSWORD_MIN_LENGTH}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg inline-flex items-center justify-center gap-2 transition"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
            </button>
          </form>
        )}

        {/* BƯỚC 4: Thành công */}
        {step === 'done' && (
          <div className="text-center">
            <Link
              to="/login"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg inline-block transition"
            >
              Đăng nhập ngay
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
