import axiosClient from '../../../core/api/axiosClient';
import type {
  TypeDatabase,
  DatabaseVersion,
  OptionDatabase,
  TypeDatabasePayload,
  VersionPayload,
  OptionDatabasePayload,
} from '../types/dbConfig';

export const dbConfigApi = {
  // ===== TYPE =====
  getAllTypes: async (): Promise<TypeDatabase[]> => {
    const res = await axiosClient.get('/dbconfig/types');
    return res.data;
  },

  createType: async (payload: TypeDatabasePayload): Promise<TypeDatabase> => {
    const res = await axiosClient.post('/dbconfig/types', payload);
    return res.data;
  },

  updateType: async (id: number, payload: TypeDatabasePayload): Promise<TypeDatabase> => {
    const res = await axiosClient.put(`/dbconfig/types/${id}`, payload);
    return res.data;
  },

  toggleTypeActive: async (id: number, isActive: boolean): Promise<TypeDatabase> => {
    const res = await axiosClient.patch(`/dbconfig/types/${id}/active`, null, {
      params: { isActive },
    });
    return res.data;
  },

  deleteType: async (id: number): Promise<void> => {
    await axiosClient.delete(`/dbconfig/types/${id}`);
  },

  // ===== VERSION =====
  getVersionsByType: async (idTypeDB: number): Promise<DatabaseVersion[]> => {
    const res = await axiosClient.get('/dbconfig/versions', { params: { idTypeDB } });
    return res.data;
  },

  createVersion: async (payload: VersionPayload): Promise<DatabaseVersion> => {
    const res = await axiosClient.post('/dbconfig/versions', payload);
    return res.data;
  },

  updateVersion: async (id: number, payload: VersionPayload): Promise<DatabaseVersion> => {
    const res = await axiosClient.put(`/dbconfig/versions/${id}`, payload);
    return res.data;
  },

  toggleVersionActive: async (id: number, isActive: boolean): Promise<DatabaseVersion> => {
    const res = await axiosClient.patch(`/dbconfig/versions/${id}/active`, null, {
      params: { isActive },
    });
    return res.data;
  },

  deleteVersion: async (id: number): Promise<void> => {
    await axiosClient.delete(`/dbconfig/versions/${id}`);
  },

  // ===== OPTION =====
  getOptionsByType: async (idTypeDB: number): Promise<OptionDatabase[]> => {
    const res = await axiosClient.get('/dbconfig/options', { params: { idTypeDB } });
    return res.data;
  },

  createOption: async (payload: OptionDatabasePayload): Promise<OptionDatabase> => {
    const res = await axiosClient.post('/dbconfig/options', payload);
    return res.data;
  },

  updateOption: async (id: number, payload: OptionDatabasePayload): Promise<OptionDatabase> => {
    const res = await axiosClient.put(`/dbconfig/options/${id}`, payload);
    return res.data;
  },

  toggleOptionActive: async (id: number, isActive: boolean): Promise<OptionDatabase> => {
    const res = await axiosClient.patch(`/dbconfig/options/${id}/active`, null, {
      params: { isActive },
    });
    return res.data;
  },

  deleteOption: async (id: number): Promise<void> => {
    await axiosClient.delete(`/dbconfig/options/${id}`);
  },
};

/** Helper lấy message lỗi từ ErrorResponse BE */
export function getErrorMessage(err: any): string {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    'Đã xảy ra lỗi. Vui lòng thử lại.'
  );
}