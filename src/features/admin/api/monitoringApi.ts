import axiosClient from '../../../core/api/axiosClient';

export interface HostOverview {
  cpuUsagePercent: number;
  ramUsagePercent: number;
  ramUsedGb: number;
  ramTotalGb: number;
  totalUsers: number;
  totalDatabases: number;
  updatedAt: string;
}

export interface HostChartData {
  labels: string[];
  cpu: number[];
  ram: number[];
}

export interface TopDatabaseItem {
  id: number;
  name: string;
  idTypeDB: number;
  engineName: string;
  ownerName: string;
  status: string;
  cpuPercent: number;
  cpuUsedCores: number;
  cpuLimitCores: number;
  ramPercent: number;
  ramUsedMb: number;
  ramLimitMb: number;
  storagePercent: number;
  storageUsedGb: number;
  storageLimitGb: number;
}

export interface SystemMonitoringResponse {
  overview: HostOverview;
  chart: HostChartData;
  topDatabases: TopDatabaseItem[];
}

export const monitoringApi = {
  getSystemMonitoring: async (params: {
    periodHours: 1 | 6 | 24;
    sortBy: 'cpu' | 'ram' | 'storage';
    idTypeDB?: number | null;
    refresh?: boolean;
  }): Promise<SystemMonitoringResponse> => {
    const query: Record<string, string | number | boolean> = {
      periodHours: params.periodHours,
      sortBy: params.sortBy,
      refresh: Boolean(params.refresh),
    };
    if (params.idTypeDB != null) {
      query.idTypeDB = params.idTypeDB;
    }
    const { data } = await axiosClient.get<SystemMonitoringResponse>('/admin/monitoring', {
      params: query,
    });
    return data;
  },
};