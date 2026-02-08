// Better Auth client configuration
// This file provides the auth client setup for the frontend

import { api, setToken, removeToken, getToken } from './api';
import { User, AuthResponse, LoginRequest, RegisterRequest } from '@/types';

export { setToken, removeToken, getToken };

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/api/auth/login', data);
  setToken(response.data.access_token);
  return response.data;
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/api/auth/register', data);
  setToken(response.data.access_token);
  return response.data;
}

export async function logout(): Promise<void> {
  try {
    await api.post('/api/auth/logout');
  } finally {
    removeToken();
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;

  try {
    const response = await api.get<User>('/api/auth/me');
    return response.data;
  } catch {
    removeToken();
    return null;
  }
}

export async function refreshToken(): Promise<string | null> {
  try {
    const response = await api.post<{ access_token: string }>('/api/auth/refresh');
    setToken(response.data.access_token);
    return response.data.access_token;
  } catch {
    removeToken();
    return null;
  }
}
