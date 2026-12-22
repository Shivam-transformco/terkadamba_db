import api from './axios';
import type { ApiResponse, } from '@/types/api';
import type { AuthResponse, User } from '@/types/user';

export const loginApi = async (email: string, password: string) => {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password });
  return data;
};

export const registerApi = async (name: string, email: string, password: string, role: string) => {
  const { data } = await api.post<ApiResponse<{ user: User }>>('/auth/register', { name, email, password, role });
  return data;
};

export const getMeApi = async () => {
  const { data } = await api.get<ApiResponse<{ user: User }>>('/auth/me');
  return data;
};

export const logoutApi = async () => {
  const { data } = await api.post('/auth/logout');
  return data;
};

export const getUsersApi = async () => {
  const { data } = await api.get<ApiResponse<{ users: User[] }>>('/auth/users');
  return data;
};

export const updateUserApi = async (id: string, updates: Partial<User>) => {
  const { data } = await api.put<ApiResponse<{ user: User }>>(`/auth/users/${id}`, updates);
  return data;
};
