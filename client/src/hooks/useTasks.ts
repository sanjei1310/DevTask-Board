import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as tasksApi from '../api/tasks.api';
import type { CreateTaskInput, TaskStatus, UpdateTaskInput } from '../types';

export const useTasks = (projectId: string) => useQuery({ queryKey: ['tasks', projectId], queryFn: () => tasksApi.getTasks(projectId), enabled: Boolean(projectId) });

export const useTaskMutations = (projectId: string) => {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });

  return {
    createTask: useMutation({ mutationFn: (input: CreateTaskInput) => tasksApi.createTask(input), onSuccess: invalidate }),
    updateTask: useMutation({ mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => tasksApi.updateTask(id, input), onSuccess: invalidate }),
    updateStatus: useMutation({ mutationFn: ({ id, status }: { id: string; status: TaskStatus }) => tasksApi.updateTaskStatus(id, status), onSuccess: invalidate }),
    deleteTask: useMutation({ mutationFn: (id: string) => tasksApi.deleteTask(id), onSuccess: invalidate }),
  };
};
