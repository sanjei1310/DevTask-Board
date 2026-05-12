import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreateProject } from '../hooks/useProjects';

const schema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CreateProjectModal = ({ open, onClose }: Props) => {
  const createProject = useCreateProject();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '', description: '' } });

  if (!open) return null;

  const onSubmit = (values: FormValues) => {
    createProject.mutate(values, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">New Project</h2>
          <button type="button" onClick={onClose} className="rounded-md p-2 text-slate-500 hover:bg-slate-100" title="Close"><X className="h-5 w-5" /></button>
        </div>
        <label className="mt-5 block text-sm font-medium text-slate-700">Name</label>
        <input {...register('name')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100" />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
        <label className="mt-4 block text-sm font-medium text-slate-700">Description</label>
        <textarea {...register('description')} rows={4} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100" />
        <button disabled={createProject.isPending} className="mt-6 w-full rounded-lg bg-accent px-4 py-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">
          {createProject.isPending ? 'Creating...' : 'Create Project'}
        </button>
      </form>
    </div>
  );
};
