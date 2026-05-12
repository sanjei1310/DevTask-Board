import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useTaskMutations } from '../hooks/useTasks';
import type { ProjectMember, Task, TaskPriority, TaskStatus } from '../types';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  assigneeId: z.string().optional(),
  dueDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  mode: 'create' | 'edit';
  projectId: string;
  status: TaskStatus;
  task?: Task | null;
  members: ProjectMember[];
  canManage: boolean;
  onClose: () => void;
}

export const TaskModal = ({ open, mode, projectId, status, task, members, canManage, onClose }: Props) => {
  const mutations = useTaskMutations(projectId);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (open) {
      reset({
        title: task?.title || '',
        description: task?.description || '',
        priority: task?.priority || 'MEDIUM',
        assigneeId: task?.assigneeId || '',
        dueDate: task?.dueDate || '',
      });
    }
  }, [open, reset, task]);

  if (!open) return null;

  const onSubmit = (values: FormValues) => {
    if (!canManage) return;
    const assigneeId = values.assigneeId || undefined;
    const dueDate = values.dueDate || undefined;
    if (mode === 'create') {
      mutations.createTask.mutate({ ...values, assigneeId, dueDate, projectId, status, priority: values.priority as TaskPriority }, { onSuccess: onClose });
      return;
    }
    if (task) {
      mutations.updateTask.mutate({ id: task.id, input: { ...values, assigneeId: assigneeId || null, dueDate: dueDate || null, priority: values.priority as TaskPriority } }, { onSuccess: onClose });
    }
  };

  const onDelete = () => {
    if (task && window.confirm('Delete this task?')) {
      mutations.deleteTask.mutate(task.id, { onSuccess: onClose });
    }
  };

  const saving = mutations.createTask.isPending || mutations.updateTask.isPending;
  const assigneeOptions = members.filter((member) => member.user);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-xl rounded-lg bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">{mode === 'create' ? 'Create Task' : canManage ? 'Edit Task' : 'Task Details'}</h2>
          <button type="button" onClick={onClose} className="rounded-md p-2 text-slate-500 hover:bg-slate-100" title="Close"><X className="h-5 w-5" /></button>
        </div>
        <label className="mt-5 block text-sm font-medium text-slate-700">Title</label>
        <input disabled={!canManage} {...register('title')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500" />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
        <label className="mt-4 block text-sm font-medium text-slate-700">Description</label>
        <textarea disabled={!canManage} {...register('description')} rows={4} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500" />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">Priority</label>
            <select disabled={!canManage} {...register('priority')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500">
              <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Assignee</label>
            <select disabled={!canManage} {...register('assigneeId')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500">
              <option value="">Unassigned</option>
              {assigneeOptions.map((member) => <option key={member.userId} value={member.userId}>{member.user?.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Due Date</label>
            <input disabled={!canManage} type="date" {...register('dueDate')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500" />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          {mode === 'edit' && canManage ? <button type="button" onClick={onDelete} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50" title="Delete task"><Trash2 className="h-4 w-4" />Delete</button> : <span />}
          {canManage ? <button disabled={saving} className="rounded-lg bg-accent px-5 py-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">{saving ? 'Saving...' : 'Save Task'}</button> : <button type="button" onClick={onClose} className="rounded-lg bg-accent px-5 py-2 font-semibold text-white hover:bg-indigo-500">Close</button>}
        </div>
      </form>
    </div>
  );
};