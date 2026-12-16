export const UI_CONFIG = {
  /** Số bản ghi mặc định mỗi trang */
  DEFAULT_PAGE_SIZE: 10,

  /** Thời gian chờ sau khi ngừng gõ mới gọi API tìm kiếm (ms) */
  SEARCH_DEBOUNCE_MS: 350,

  /** Thời gian hiển thị icon "Đã copy" (ms) */
  COPY_FEEDBACK_MS: 1500,

  /** Thời gian tự ẩn thông báo thao tác (ms) */
  TOAST_DURATION_MS: 3000,

  /** Ngưỡng phần trăm đổi màu cảnh báo tài nguyên */
  USAGE_WARN_PERCENT: 70,
  USAGE_DANGER_PERCENT: 85,

  /** Cấu hình luồng Quên mật khẩu OTP */
  OTP_LENGTH: 6,
  OTP_RESEND_COOLDOWN_SECONDS: 60,
  PASSWORD_MIN_LENGTH: 6,
} as const;
