import axiosClient from '../../../core/api/axiosClient';

export interface BackupConfigItem {
  idTypeDB: number;
  name: string;
  isActive: boolean;
  backupTime: string; // "HH:mm"
  retentionDays: number;
  lastBackupDate: string | null;
}

export interface UpdateBackupConfigPayload {
  backupTime: string;
  retentionDays: number;
}

export const backupConfigApi = {
  getAll: async (): Promise<BackupConfigItem[]> => {
    const { data } = await axiosClient.get<BackupConfigItem[]>('/backups/configs');
    return data;
  },

  update: async (
    idTypeDB: number,
    payload: UpdateBackupConfigPayload
  ): Promise<BackupConfigItem> => {
    const { data } = await axiosClient.put<BackupConfigItem>(
      `/backups/configs/${idTypeDB}`,
      payload
    );
    return data;
  },
};