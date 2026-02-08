'use client';

import { useState, useEffect, useCallback } from 'react';
import { Task, TaskCreate, TaskUpdate, TaskFilter, TaskSort, SortOrder } from '@/types';

// Demo mode flag - set to false when backend is ready
const DEMO_MODE = false;

// Demo tasks storage
const DEMO_TASKS_KEY = 'todo_demo_tasks';
const CURRENT_USER_KEY = 'todo_current_user';

function getCurrentUserId(): string | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  if (!stored) return null;
  const user = JSON.parse(stored);
  return user?.id || null;
}

function getDemoTasks(): Task[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(DEMO_TASKS_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveDemoTasks(tasks: Task[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DEMO_TASKS_KEY, JSON.stringify(tasks));
}

interface UseTasksOptions {
  filter?: TaskFilter;
  sort?: TaskSort;
  order?: SortOrder;
}

interface UseTasksReturn {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  createTask: (data: TaskCreate) => Promise<{ success: boolean; task?: Task; error?: string }>;
  updateTask: (id: string, data: TaskUpdate) => Promise<{ success: boolean; task?: Task; error?: string }>;
  deleteTask: (id: string) => Promise<{ success: boolean; error?: string }>;
  toggleTask: (id: string) => Promise<{ success: boolean; task?: Task; error?: string }>;
}

export function useTasks(options: UseTasksOptions = {}): UseTasksReturn {
  const { filter = 'all', sort = 'created_at', order = 'desc' } = options;
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    if (DEMO_MODE) {
      // Demo mode - filter and sort locally
      const userId = getCurrentUserId();
      if (!userId) {
        setTasks([]);
        setIsLoading(false);
        return;
      }

      let allTasks = getDemoTasks().filter(t => t.user_id === userId);

      // Apply filter
      if (filter === 'pending') {
        allTasks = allTasks.filter(t => !t.completed);
      } else if (filter === 'completed') {
        allTasks = allTasks.filter(t => t.completed);
      }

      // Apply sort
      allTasks.sort((a, b) => {
        let comparison = 0;

        if (sort === 'created_at') {
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        } else if (sort === 'due_date') {
          const aDate = a.due_date ? new Date(a.due_date).getTime() : Infinity;
          const bDate = b.due_date ? new Date(b.due_date).getTime() : Infinity;
          comparison = aDate - bDate;
        } else if (sort === 'priority') {
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        }

        return order === 'asc' ? comparison : -comparison;
      });

      setTasks(allTasks);
      setIsLoading(false);
      return;
    }

    // Real API mode
    try {
      const { api, getErrorMessage } = await import('@/lib/api');
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      params.append('sort', sort);
      params.append('order', order);

      const response = await api.get<Task[]>(`/api/tasks?${params.toString()}`);
      setTasks(response.data);
    } catch (err) {
      const { getErrorMessage } = await import('@/lib/api');
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [filter, sort, order]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(async (data: TaskCreate) => {
    if (DEMO_MODE) {
      const userId = getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'Not authenticated' };
      }

      const newTask: Task = {
        id: crypto.randomUUID(),
        user_id: userId,
        title: data.title,
        description: data.description || null,
        due_date: data.due_date || null,
        priority: data.priority || 'medium',
        completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const allTasks = getDemoTasks();
      saveDemoTasks([...allTasks, newTask]);
      setTasks((prev) => [newTask, ...prev]);
      return { success: true, task: newTask };
    }

    // Real API mode
    try {
      const { api } = await import('@/lib/api');
      const response = await api.post<Task>('/api/tasks', data);
      setTasks((prev) => [response.data, ...prev]);
      return { success: true, task: response.data };
    } catch (err) {
      const { getErrorMessage } = await import('@/lib/api');
      return { success: false, error: getErrorMessage(err) };
    }
  }, []);

  const updateTask = useCallback(async (id: string, data: TaskUpdate) => {
    if (DEMO_MODE) {
      const allTasks = getDemoTasks();
      const taskIndex = allTasks.findIndex(t => t.id === id);

      if (taskIndex === -1) {
        return { success: false, error: 'Task not found' };
      }

      const updatedTask: Task = {
        ...allTasks[taskIndex],
        ...data,
        updated_at: new Date().toISOString(),
      };

      allTasks[taskIndex] = updatedTask;
      saveDemoTasks(allTasks);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      return { success: true, task: updatedTask };
    }

    // Real API mode
    try {
      const { api } = await import('@/lib/api');
      const response = await api.patch<Task>(`/api/tasks/${id}`, data);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? response.data : task))
      );
      return { success: true, task: response.data };
    } catch (err) {
      const { getErrorMessage } = await import('@/lib/api');
      return { success: false, error: getErrorMessage(err) };
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    if (DEMO_MODE) {
      const allTasks = getDemoTasks();
      const filteredTasks = allTasks.filter(t => t.id !== id);
      saveDemoTasks(filteredTasks);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      return { success: true };
    }

    // Real API mode
    try {
      const { api } = await import('@/lib/api');
      await api.delete(`/api/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      return { success: true };
    } catch (err) {
      const { getErrorMessage } = await import('@/lib/api');
      return { success: false, error: getErrorMessage(err) };
    }
  }, []);

  const toggleTask = useCallback(async (id: string) => {
    if (DEMO_MODE) {
      const allTasks = getDemoTasks();
      const taskIndex = allTasks.findIndex(t => t.id === id);

      if (taskIndex === -1) {
        return { success: false, error: 'Task not found' };
      }

      const updatedTask: Task = {
        ...allTasks[taskIndex],
        completed: !allTasks[taskIndex].completed,
        updated_at: new Date().toISOString(),
      };

      allTasks[taskIndex] = updatedTask;
      saveDemoTasks(allTasks);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      return { success: true, task: updatedTask };
    }

    // Real API mode
    try {
      const { api } = await import('@/lib/api');
      const response = await api.post<Task>(`/api/tasks/${id}/toggle`);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? response.data : task))
      );
      return { success: true, task: response.data };
    } catch (err) {
      const { getErrorMessage } = await import('@/lib/api');
      return { success: false, error: getErrorMessage(err) };
    }
  }, []);

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
  };
}
