import axiosClient from '../../../core/api/axiosClient';
import type { PaginationResponse } from '../../../core/types/api';
import type {
  AdminDatabaseItem,
  AdminDatabaseQueryParams,
  AdminDatabaseSummary,
} from '../types/database';

export const adminDatabaseApi = {
  getAll: async (
    params: AdminDatabaseQueryParams = {}
  ): Promise<PaginationResponse<AdminDatabaseItem>> => {
    const { data } = await axiosClient.get('/databases/admin', { params });
    return data;
  },

  getSummary: async (): Promise<AdminDatabaseSummary> => {
    const { data } = await axiosClient.get('/databases/admin/summary');
    return data;
  },
};