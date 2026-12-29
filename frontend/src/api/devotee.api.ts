import api from './axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { Devotee } from '@/types/devotee';

export interface DevoteeQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  addressSearch?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  gender?: string;
  occupationType?: string;
  connectionSource?: string;
  initiationStatus?: string;
  isECSDonor?: string;
  isMarried?: string;
  isActive?: string;
  city?: string;
  chantingRoundsMin?: string;
  chantingRoundsMax?: string;
  connectedSinceYear?: string;
}

export const getDevoteesApi = async (params: DevoteeQueryParams = {}) => {
  const { data } = await api.get<PaginatedResponse<Devotee>>('/devotees', { params });
  return data;
};

export const getDevoteeApi = async (id: string) => {
  const { data } = await api.get<ApiResponse<{ devotee: Devotee }>>(`/devotees/${id}`);
  return data;
};

export const createDevoteeApi = async (devotee: Partial<Devotee>) => {
  const { data } = await api.post<ApiResponse<{ devotee: Devotee }>>('/devotees', devotee);
  return data;
};

export const updateDevoteeApi = async (id: string, devotee: Partial<Devotee>) => {
  const { data } = await api.put<ApiResponse<{ devotee: Devotee }>>(`/devotees/${id}`, devotee);
  return data;
};

export const deleteDevoteeApi = async (id: string) => {
  const { data } = await api.delete<ApiResponse<null>>(`/devotees/${id}`);
  return data;
};

export const bulkImportApi = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<ApiResponse<{ success: number; failed: number; errors: Array<{ row: number; message: string }> }>>('/devotees/bulk-import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const exportDevoteesApi = async () => {
  const response = await api.get('/devotees/export', { responseType: 'blob' });
  return response.data;
};
