'use client';

import { TaskFilter, TaskSort, SortOrder } from '@/types';
import { cn } from '@/lib/utils';

interface TaskFiltersProps {
  filter: TaskFilter;
  sort: TaskSort;
  order: SortOrder;
  onFilterChange: (filter: TaskFilter) => void;
  onSortChange: (sort: TaskSort) => void;
  onOrderChange: (order: SortOrder) => void;
  taskCount: number;
}

export function TaskFilters({
  filter,
  sort,
  order,
  onFilterChange,
  onSortChange,
  onOrderChange,
  taskCount,
}: TaskFiltersProps) {
  const filters: { value: TaskFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
  ];

  const sorts: { value: TaskSort; label: string }[] = [
    { value: 'created_at', label: 'Created' },
    { value: 'due_date', label: 'Due Date' },
    { value: 'priority', label: 'Priority' },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      {/* Filter tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => onFilterChange(f.value)}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-md transition-colors',
              filter === f.value
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Sort and count */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">
          {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
        </span>

        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as TaskSort)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {sorts.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => onOrderChange(order === 'asc' ? 'desc' : 'asc')}
            className="p-1.5 text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg"
            title={order === 'asc' ? 'Ascending' : 'Descending'}
          >
            {order === 'asc' ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
