/**
 * Format dung lượng đã dùng (đầu vào đơn vị GB) sang KB / MB / GB dễ đọc.
 */
export function formatUsedFromGb(gb?: number | null): string {
  if (gb == null || Number.isNaN(gb) || gb <= 0) {
    return '0 MB';
  }

  if (gb >= 1) {
    return `${Number(gb.toFixed(2))} GB`;
  }

  const mb = gb * 1024;
  if (mb < 1) {
    const kb = Math.round(mb * 1024);
    return kb < 1 ? '< 1 KB' : `${kb} KB`;
  }

  if (mb >= 100) {
    return `${Math.round(mb)} MB`;
  }

  return `${Number(mb.toFixed(1))} MB`;
}

/**
 * Format dung lượng giới hạn gói (đầu vào đơn vị GB).
 */
export function formatLimitFromGb(gb?: number | null): string {
  if (gb == null || Number.isNaN(gb) || gb <= 0) {
    return '0 GB';
  }

  if (gb < 1) {
    return `${Math.round(gb * 1024)} MB`;
  }

  return `${Number(gb.toFixed(2))} GB`;
}

/**
 * Ghép cặp "đã dùng / giới hạn" cho cả RAM và Storage.
 * Ví dụ: formatUsagePair(0.07, 1) -> "71.7 MB / 1 GB"
 */
export function formatUsagePair(
  usedGb?: number | null,
  limitGb?: number | null
): string {
  return `${formatUsedFromGb(usedGb)} / ${formatLimitFromGb(limitGb)}`;
}
