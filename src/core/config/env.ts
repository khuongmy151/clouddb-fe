function parseNumberEnv(
  raw: string | undefined,
  fallback: number,
  min = 1
): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
}

function parseStringEnv(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

export const env = {
  apiUrl: parseStringEnv(import.meta.env.VITE_API_URL, 'http://localhost:8080').replace(
    /\/+$/,
    ''
  ),
  resourceRefreshMs: parseNumberEnv(
    import.meta.env.VITE_RESOURCE_REFRESH_MS,
    180_000,
    60_000
  ),
  dbCreatingPollMs: parseNumberEnv(
    import.meta.env.VITE_DB_CREATING_POLL_MS,
    3_000,
    1_000
  ),
  logIdleTimeoutMs: parseNumberEnv(
    import.meta.env.VITE_LOG_IDLE_TIMEOUT_MS,
    900_000,
    60_000
  ),
  defaultDbName: parseStringEnv(
    import.meta.env.VITE_DEFAULT_DB_NAME,
    'defaultdb'
  ),
  logStreamTail: parseNumberEnv(import.meta.env.VITE_LOG_STREAM_TAIL, 200, 10),
  logDownloadTail: parseNumberEnv(
    import.meta.env.VITE_LOG_DOWNLOAD_TAIL,
    2000,
    50
  ),
} as const;
