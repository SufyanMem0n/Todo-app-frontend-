'use client';

import { useState, useCallback } from 'react';
import { Task, TaskCreate, TaskUpdate, TaskFilter, TaskSort, SortOrder } from '@/types';
import { useTasks } from '@/hooks/useTasks';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TaskList } from '@/components/tasks/TaskList';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { DeleteConfirmModal } from '@/components/tasks/DeleteConfirmModal';
import { toast } from '@/components/ui/Toast';

export default function TasksPage() {
  // Filter state
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [sort, setSort] = useState<TaskSort>('created_at');
  const [order, setOrder] = useState<SortOrder>('desc');

  // Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tasks hook
  const { tasks, isLoading, createTask, updateTask, deleteTask, toggleTask } = useTasks({
    filter,
    sort,
    order,
  });

  // Handlers
  const handleCreateTask = useCallback(async (data: TaskCreate | TaskUpdate) => {
    setIsSubmitting(true);
    const result = await createTask(data as TaskCreate);
    setIsSubmitting(false);

    if (result.success) {
      setIsFormOpen(false);
      toast('Task created successfully', 'success');
    }
    return result;
  }, [createTask]);

  const handleUpdateTask = useCallback(async (data: TaskCreate | TaskUpdate) => {
    if (!editingTask) return { success: false, error: 'No task selected' };

    setIsSubmitting(true);
    const result = await updateTask(editingTask.id, data as TaskUpdate);
    setIsSubmitting(false);

    if (result.success) {
      setEditingTask(null);
      toast('Task updated successfully', 'success');
    }
    return result;
  }, [editingTask, updateTask]);

  const handleDeleteTask = useCallback(async (id: string) => {
    const result = await deleteTask(id);
    if (result.success) {
      setDeletingTask(null);
      toast('Task deleted', 'success');
    }
    return result;
  }, [deleteTask]);

  const handleToggleTask = useCallback(async (id: string) => {
    const result = await toggleTask(id);
    if (result.success && result.task) {
      toast(
        result.task.completed ? 'Task completed!' : 'Task marked as pending',
        'success'
      );
    }
  }, [toggleTask]);

  const handleEdit = useCallback((task: Task) => {
    setEditingTask(task);
  }, []);

  const handleDelete = useCallback((task: Task) => {
    setDeletingTask(task);
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
          <p className="text-gray-600 mt-1">Manage and organize your tasks</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Task
        </Button>
      </div>

      {/* Filters */}
      <TaskFilters
        filter={filter}
        sort={sort}
        order={order}
        onFilterChange={setFilter}
        onSortChange={setSort}
        onOrderChange={setOrder}
        taskCount={tasks.length}
      />

      {/* Task list */}
      <TaskList
        tasks={tasks}
        isLoading={isLoading}
        onToggle={handleToggleTask}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Create task modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Create New Task"
      >
        <TaskForm
          onSubmit={handleCreateTask}
          onCancel={() => setIsFormOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Edit task modal */}
      <Modal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        title="Edit Task"
      >
        <TaskForm
          task={editingTask}
          onSubmit={handleUpdateTask}
          onCancel={() => setEditingTask(null)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Delete confirmation modal */}
      <DeleteConfirmModal
        task={deletingTask}
        isOpen={!!deletingTask}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteTask}
      />
    </div>
  );
}
