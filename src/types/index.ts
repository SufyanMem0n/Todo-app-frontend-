// User types
export interface User {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  token_type: 'bearer';
}

export interface TokenResponse {
  access_token: string;
  token_type: 'bearer';
}

// Task types
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: Priority;
  completed: boolean;
  created_at: string;
  updated_at: string;
  is_overdue?: boolean;
}

export interface TaskCreate {
  title: string;
  description?: string;
  due_date?: string;
  priority?: Priority;
}

export interface TaskUpdate {
  title?: string;
  description?: string | null;
  due_date?: string | null;
  priority?: Priority;
  completed?: boolean;
}

// API types
export interface ErrorResponse {
  detail: string;
  code?: string;
  field?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

// Filter types
export type TaskFilter = 'all' | 'pending' | 'completed';
export type TaskSort = 'created_at' | 'due_date' | 'priority';
export type SortOrder = 'asc' | 'desc';
