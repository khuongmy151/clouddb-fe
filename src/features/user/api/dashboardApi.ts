import axiosClient from '../../../core/api/axiosClient';

export interface DashboardDatabaseItem {
  id: number;
  name: string;
  engineName?: string;
  typeName?: string;
  typeDatabaseName?: string;
  version?: string;
  storage?: number;
  storageLimit?: number;
  usedStorage?: number;
  status: string;
  createdAt: string;
}

export interface DashboardNotificationItem {
  id: number;
  title?: string;
  message: string;
  type?: string;
  link?: string | null;
  isRead?: boolean;
  read?: boolean;
  createdAt: string;
}

export interface DashboardActivityItem {
  id: number;
  idUser: number;
  targetUser: number | null;
  targetDb: number | null;
  actionType: string;
  description: string;
  createdAt: string;
  username?: string | null;
  fullname?: string | null;
  targetUsername?: string | null;
}

export interface DashboardResponse {
  username: string;
  fullname: string;
  role: string;
  serverTime: string;
  totalDatabases: number;
  runningDatabases: number;
  unreadNotifications: number;
  recentDatabases: DashboardDatabaseItem[];
  recentNotifications: DashboardNotificationItem[];
  recentActivities: DashboardActivityItem[];
}

export const dashboardApi = {
  getDashboard: async (): Promise<DashboardResponse> => {
    const { data } = await axiosClient.get<DashboardResponse>('/dashboard');
    return data;
  },
};
