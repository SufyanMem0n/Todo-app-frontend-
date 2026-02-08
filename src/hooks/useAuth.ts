'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { User, LoginRequest, RegisterRequest } from '@/types';

// Demo mode flag - set to false when backend is ready
const DEMO_MODE = false;

// Demo user storage
const DEMO_USERS_KEY = 'todo_demo_users';
const CURRENT_USER_KEY = 'todo_current_user';

interface StoredUser {
  id: string;
  email: string;
  password: string;
  name: string | null;
  created_at: string;
}

function getDemoUsers(): StoredUser[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(DEMO_USERS_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveDemoUsers(users: StoredUser[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
}

function getCurrentDemoUser(): User | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  return stored ? JSON.parse(stored) : null;
}

function setCurrentDemoUser(user: User | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (DEMO_MODE) {
        const user = getCurrentDemoUser();
        setState({
          user,
          isLoading: false,
          isAuthenticated: !!user,
        });
        return;
      }

      // Real API mode
      const { api, getToken, removeToken } = await import('@/lib/api');
      const token = getToken();
      if (!token) {
        setState({ user: null, isLoading: false, isAuthenticated: false });
        return;
      }

      try {
        const response = await api.get<User>('/api/auth/me');
        setState({
          user: response.data,
          isLoading: false,
          isAuthenticated: true,
        });
      } catch {
        removeToken();
        setState({ user: null, isLoading: false, isAuthenticated: false });
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (data: LoginRequest): Promise<{ success: boolean; error?: string }> => {
    if (DEMO_MODE) {
      // Demo login
      const users = getDemoUsers();
      const user = users.find(u => u.email === data.email && u.password === data.password);

      if (!user) {
        return { success: false, error: 'Invalid email or password' };
      }

      const authUser: User = {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at,
      };

      setCurrentDemoUser(authUser);
      setState({
        user: authUser,
        isLoading: false,
        isAuthenticated: true,
      });
      return { success: true };
    }

    // Real API mode
    try {
      const { api, setToken } = await import('@/lib/api');
      const typesModule = await import('@/types');
      const response = await api.post<typesModule.AuthResponse>('/api/auth/login', data);
      const authResponse = response.data as any;
      setToken(authResponse.access_token);
      setState({
        user: authResponse.user,
        isLoading: false,
        isAuthenticated: true,
      });
      return { success: true };
    } catch (error: any) {
      const message = error?.response?.data?.detail || 'Login failed';
      return { success: false, error: message };
    }
  }, []);

  const register = useCallback(async (data: RegisterRequest): Promise<{ success: boolean; error?: string }> => {
    if (DEMO_MODE) {
      // Demo registration
      const users = getDemoUsers();

      if (users.find(u => u.email === data.email)) {
        return { success: false, error: 'Email already registered' };
      }

      const newUser: StoredUser = {
        id: crypto.randomUUID(),
        email: data.email,
        password: data.password,
        name: data.name || null,
        created_at: new Date().toISOString(),
      };

      saveDemoUsers([...users, newUser]);

      const authUser: User = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        created_at: newUser.created_at,
      };

      setCurrentDemoUser(authUser);
      setState({
        user: authUser,
        isLoading: false,
        isAuthenticated: true,
      });
      return { success: true };
    }

    // Real API mode
    try {
      const { api, setToken } = await import('@/lib/api');
      const typesModule = await import('@/types');
      const response = await api.post<typesModule.AuthResponse>('/api/auth/register', data);
      const authResponse = response.data as any;
      setToken(authResponse.access_token);
      setState({
        user: authResponse.user,
        isLoading: false,
        isAuthenticated: true,
      });
      return { success: true };
    } catch (error: any) {
      const message = error?.response?.data?.detail || 'Registration failed';
      return { success: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    if (DEMO_MODE) {
      setCurrentDemoUser(null);
      setState({ user: null, isLoading: false, isAuthenticated: false });
      router.push('/');
      return;
    }

    // Real API mode
    try {
      const { api, removeToken } = await import('@/lib/api');
      await api.post('/api/auth/logout');
      removeToken();
    } catch {
      const { removeToken } = await import('@/lib/api');
      removeToken();
    } finally {
      setState({ user: null, isLoading: false, isAuthenticated: false });
      router.push('/');
    }
  }, [router]);

  return {
    ...state,
    login,
    register,
    logout,
  };
}
