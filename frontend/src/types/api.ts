export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AIChatMessage {
  role: 'user' | 'assistant';
  content: string;
  query?: unknown[] | null;
  results?: unknown[] | null;
  resultCount?: number;
  type?: 'chat' | 'query';
}

export interface AIQueryResponse {
  type: 'chat' | 'query';
  message: string;
  explanation?: string;
  query: unknown[] | null;
  results: unknown[] | null;
  resultCount?: number;
}
