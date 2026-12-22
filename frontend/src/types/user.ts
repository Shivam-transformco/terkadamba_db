export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'viewer';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
