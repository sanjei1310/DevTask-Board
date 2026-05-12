import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6),
}).refine((values) => values.password === values.confirmPassword, { message: 'Passwords must match', path: ['confirmPassword'] });

type FormValues = z.infer<typeof schema>;

export const RegisterPage = () => {
  const { registerMutation } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <form onSubmit={handleSubmit(({ confirmPassword, ...values }) => registerMutation.mutate(values))} className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">Create Account</h1>
        <p className="mt-2 text-sm text-slate-500">Start organizing your development work.</p>
        <label className="mt-6 block text-sm font-medium text-slate-700">Name</label>
        <input {...register('name')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100" />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
        <label className="mt-4 block text-sm font-medium text-slate-700">Email</label>
        <input {...register('email')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100" />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        <label className="mt-4 block text-sm font-medium text-slate-700">Password</label>
        <input type="password" {...register('password')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100" />
        {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
        <label className="mt-4 block text-sm font-medium text-slate-700">Confirm Password</label>
        <input type="password" {...register('confirmPassword')} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100" />
        {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>}
        {registerMutation.isError && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Registration failed. The email may already be in use.</p>}
        <button disabled={registerMutation.isPending} className="mt-6 w-full rounded-lg bg-accent px-4 py-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">{registerMutation.isPending ? 'Creating...' : 'Register'}</button>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link className="font-semibold text-accent" to="/login">Login</Link></p>
      </form>
    </main>
  );
};
