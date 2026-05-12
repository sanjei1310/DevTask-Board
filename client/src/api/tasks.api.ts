import { api } from './axios';
import type { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from '../types';

export const getTasks = async (projectId: string): Promise<Task[]> => {
  const { data } = await api.get<{ tasks: Task[] }>('/tasks', { params: { projectId } });
  return data.tasks;
};

export const getTask = async (id: string): Promise<Task> => {
  const { data } = await api.get<{ task: Task }>(`/tasks/${id}`);
  return data.task;
};

export const createTask = async (input: CreateTaskInput): Promise<Task> => {
  const { data } = await api.post<{ task: Task }>('/tasks', input);
  return data.task;
};

export const updateTask = async (id: string, input: UpdateTaskInput): Promise<Task> => {
  const { data } = await api.patch<{ task: Task }>(`/tasks/${id}`, input);
  return data.task;
};

export const updateTaskStatus = async (id: string, status: TaskStatus): Promise<Task> => {
  const { data } = await api.patch<{ task: Task }>(`/tasks/${id}/status`, { status });
  return data.task;
};

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};
