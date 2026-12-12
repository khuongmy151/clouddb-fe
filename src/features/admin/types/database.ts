export type DatabaseStatus = 'CREATING' | 'RUNNING' | 'STOPPED' | 'FAILED';

export type AdminDatabaseSortField =
  | 'createdAt'
  | 'cpuUsage'
  | 'ramUsage'
  | 'storageUsage';

export type SortDirection = 'asc' | 'desc';

export interface AdminDatabaseItem {
  id: number;
  name: string;
  idTypeDB: number;
  engineName: string;
  version: string;
  idUser: number;
  ownerUsername: string;
  ownerFullname: string | null;
  ownerEmail: string | null;
  status: DatabaseStatus;
  cpuLimit: number | null;
  ramLimit: number | null;
  storageLimit: number | null;
  usedStorage: number | null;
  cpuUsage: number | null;
  ramUsage: number | null;
  storageUsagePercent: number | null;
  metricsUpdatedAt: string | null;
  createdAt: string;
}

export interface AdminDatabaseSummary {
  total: number;
  running: number;
  stopped: number;
  creating: number;
  failed: number;
}

export interface AdminDatabaseQueryParams {
  keyword?: string;
  status?: DatabaseStatus;
  idTypeDB?: number;
  page?: number;
  size?: number;
  sortBy?: AdminDatabaseSortField;
  sortDir?: SortDirection;
}