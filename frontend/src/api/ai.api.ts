import api from './axios';
import type { ApiResponse, AIQueryResponse, AIChatMessage } from '@/types/api';

export const aiQueryApi = async (message: string, conversationHistory: AIChatMessage[] = []) => {
  const { data } = await api.post<ApiResponse<AIQueryResponse>>('/ai/query', {
    message,
    conversationHistory: conversationHistory.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });
  return data;
};
