import axiosClient from '../../../core/api/axiosClient';
import { env } from '../../../core/config/env';

export type DatabaseStatus = 'CREATING' | 'RUNNING' | 'STOPPED' | 'FAILED';

export type DatabaseLogLevel = 'INFO' | 'WARN' | 'ERROR' | 'RAW';

export interface DatabaseLogLine {
  timestamp: string | null;
  level: DatabaseLogLevel;
  stream: 'STDOUT' | 'STDERR';
  message: string;
}

export interface DatabaseResponse {
  id: number;
  idTypeDB: number;
  version: string;
  idUser: number;
  name: string;
  username: string;
  password: string | null;
  containerId: string | null;
  host: string | null;
  portContainer: number | null;
  cpu: number | null;
  ram: number | null;
  usedStorage: number | null;
  storage: number | null;
  status: DatabaseStatus;
  createdAt: string;
}

export interface CreateDatabaseRequest {
  name: string;
  idTypeDB: number;
  idVersion: number;
  idOption: number;
}

export interface ResourceHistoryPoint {
  label: string;
  timestamp: string;
  cpuPercent: number;
  ramPercent: number;
}

export interface DatabaseResourcesResponse {
  databaseId: number;
  status: DatabaseStatus;
  cpuLimitCores: number;
  cpuPercent: number;
  cpuUsedCores: number;
  ramLimitGb: number;
  ramPercent: number;
  ramUsedGb: number;
  storageLimitGb: number;
  storageUsedGb: number;
  storagePercent: number;
  updatedAt: string | null;
  history: ResourceHistoryPoint[];
}

function extractFilenameFromDisposition(disposition?: string, fallback = 'database.log'): string {
  if (!disposition) return fallback;
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }
  const basicMatch = disposition.match(/filename="?([^"]+)"?/i);
  if (basicMatch?.[1]) {
    return basicMatch[1];
  }
  return fallback;
}

export const databaseApi = {
  getMyDatabases: async (): Promise<DatabaseResponse[]> => {
    const { data } = await axiosClient.get<DatabaseResponse[]>('/databases');
    return data;
  },

  getDatabaseDetail: async (id: number): Promise<DatabaseResponse> => {
    const { data } = await axiosClient.get<DatabaseResponse>(`/databases/${id}`);
    return data;
  },

  getDatabaseResources: async (
    id: number,
    params?: { hours?: 6 | 12 | 24; refresh?: boolean }
  ): Promise<DatabaseResourcesResponse> => {
    const { data } = await axiosClient.get<DatabaseResourcesResponse>(
      `/databases/${id}/resources`,
      {
        params: {
          hours: params?.hours ?? 24,
          refresh: Boolean(params?.refresh),
        },
      }
    );
    return data;
  },

  createDatabase: async (payload: CreateDatabaseRequest): Promise<DatabaseResponse> => {
    const { data } = await axiosClient.post<DatabaseResponse>('/databases', payload);
    return data;
  },

  startDatabase: async (id: number): Promise<DatabaseResponse> => {
    const { data } = await axiosClient.post<DatabaseResponse>(`/databases/${id}/start`);
    return data;
  },

  stopDatabase: async (id: number): Promise<DatabaseResponse> => {
    const { data } = await axiosClient.post<DatabaseResponse>(`/databases/${id}/stop`);
    return data;
  },

  restartDatabase: async (id: number): Promise<DatabaseResponse> => {
    const { data } = await axiosClient.post<DatabaseResponse>(`/databases/${id}/restart`);
    return data;
  },

  deleteDatabase: async (id: number): Promise<void> => {
    await axiosClient.delete(`/databases/${id}`);
  },

  getLogStreamUrl: (id: number, tail = env.logStreamTail): string => {
    return `${env.apiUrl}/databases/${id}/logs/stream?tail=${tail}`;
  },

  downloadDatabaseLogs: async (
    id: number,
    tail = env.logDownloadTail
  ): Promise<{ blob: Blob; filename: string }> => {
    const response = await axiosClient.get<Blob>(`/databases/${id}/logs/download`, {
      params: { tail },
      responseType: 'blob',
    });
    const disposition = response.headers['content-disposition'] as string | undefined;
    const filename = extractFilenameFromDisposition(disposition, `database-${id}.log`);
    return { blob: response.data, filename };
  },
};

/**
 * Map tên loại DB từ backend sang đường dẫn logo local.
 * Trả về null nếu chưa có logo tương ứng để UI render icon mặc định.
 */
export function getDbLogo(typeName?: string | null): string | null {
  if (!typeName) return null;
  const normalized = typeName.toLowerCase();

  if (normalized.includes('mysql')) return '/logos/mysql.png';
  if (normalized.includes('postgre')) return '/logos/postgresql.png';
  if (normalized.includes('mongo')) return '/logos/mongodb.png';
  if (normalized.includes('sqlserver') || normalized.includes('sql server') || normalized.includes('mssql')) {
    return '/logos/sqlserver.png';
  }

  return null;
}

/** Cấu hình hiển thị badge trạng thái dùng chung cho danh sách & chi tiết */
export const DATABASE_STATUS_META: Record<
  DatabaseStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  CREATING: {
    label: 'Đang khởi tạo',
    badgeClass: 'bg-blue-100 text-blue-700',
    dotClass: 'bg-blue-500 animate-pulse',
  },
  RUNNING: {
    label: 'Running',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    dotClass: 'bg-emerald-500',
  },
  STOPPED: {
    label: 'Powered off',
    badgeClass: 'bg-gray-100 text-gray-600',
    dotClass: 'bg-gray-400',
  },
  FAILED: {
    label: 'Khởi tạo lỗi',
    badgeClass: 'bg-red-100 text-red-700',
    dotClass: 'bg-red-500',
  },
};

export type DeleteDatabaseOtpResponse = {
  requiresOtp: boolean;
  maskedEmail: string;
  expirationMinutes: number;
  cooldownSeconds: number;
  message: string;
};

export const requestDeleteDatabaseOtp = async (
  databaseId: number
): Promise<DeleteDatabaseOtpResponse> => {
  const { data } = await axiosClient.post<DeleteDatabaseOtpResponse>(
    `/databases/${databaseId}/delete-otp`
  );
  return data;
};

export const deleteDatabase = async (
  databaseId: number,
  otp?: string
): Promise<void> => {
  await axiosClient.delete(`/databases/${databaseId}`, {
    data: otp ? { otp } : undefined,
  });
};

