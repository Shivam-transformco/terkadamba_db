import api from './axios';
import type { PaginatedResponse } from '@/types/api';

export interface AuditLog {
  _id: string;
  action: string;
  entity: string;
  entityId: string;
  entityName: string;
  userId: string;
  userName: string;
  userRole: string;
  changes: Record<string, unknown>;
  metadata: Record<string, unknown>;
  ipAddress: string;
  createdAt: string;
}

export const getAuditLogsApi = async (params: { page?: number; limit?: number; action?: string; entity?: string }) => {
  const { data } = await api.get<PaginatedResponse<AuditLog>>('/audit-logs', { params });
  return data;
};
