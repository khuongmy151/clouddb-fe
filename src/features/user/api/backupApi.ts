import axiosClient from '../../../core/api/axiosClient';

export type BackupStatus = 'SUCCESS' | 'FAILED';

export interface BackupItem {
  id: number;
  idDB: number;
  fileName: string;
  fileSizeMb: number | null;
  status: BackupStatus;
  createdAt: string;
}

export const backupApi = {
  getBackups: async (databaseId: number): Promise<BackupItem[]> => {
    const { data } = await axiosClient.get<BackupItem[]>(`/databases/${databaseId}/backups`);
    return data;
  },

  downloadBackup: async (
    databaseId: number,
    backupId: number,
    fallbackFileName: string
  ): Promise<{ blob: Blob; filename: string }> => {
    const response = await axiosClient.get<Blob>(
      `/databases/${databaseId}/backups/${backupId}/download`,
      { responseType: 'blob' }
    );

    const disposition = response.headers['content-disposition'] as string | undefined;
    const match = disposition?.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1] || fallbackFileName;

    return { blob: response.data, filename };
  },

  restoreBackup: async (databaseId: number, backupId: number): Promise<{ message: string }> => {
    const { data } = await axiosClient.post<{ message: string }>(
      `/databases/${databaseId}/backups/${backupId}/restore`
    );
    return data;
  },
};