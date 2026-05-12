import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Shield, Trash2, UserPlus } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getUsers } from '../api/users.api';
import { useProjectMemberMutations } from '../hooks/useProjects';
import type { ProjectMember, ProjectMemberRole } from '../types';
import { UserAvatar } from './UserAvatar';

const schema = z.object({
  userId: z.string().min(1, 'Select a user'),
  role: z.enum(['LEAD', 'MEMBER']),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  projectId: string;
  members: ProjectMember[];
  ownerId: string;
  canManage: boolean;
}

const roleClasses: Record<ProjectMemberRole, string> = {
  LEAD: 'bg-indigo-100 text-indigo-700',
  MEMBER: 'bg-slate-100 text-slate-700',
};

export const ProjectTeamPanel = ({ projectId, members, ownerId, canManage }: Props) => {
  const usersQuery = useQuery({ queryKey: ['users'], queryFn: getUsers, enabled: canManage });
  const mutations = useProjectMemberMutations(projectId);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { userId: '', role: 'MEMBER' },
  });

  const memberIds = useMemo(() => new Set(members.map((member) => member.userId)), [members]);
  const availableUsers = usersQuery.data?.filter((user) => !memberIds.has(user.id)) || [];
  const busy = mutations.addMember.isPending || mutations.updateMember.isPending || mutations.removeMember.isPending;

  const onSubmit = (values: FormValues) => {
    mutations.addMember.mutate(values, { onSuccess: () => reset({ userId: '', role: 'MEMBER' }) });
  };

  return (
    <section className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Project Team</h2>
          <p className="mt-1 text-sm text-slate-500">Leads assign work. Members collaborate on shared tasks.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">{members.length} members</span>
      </div>

      {canManage && (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 grid gap-3 lg:grid-cols-[1fr_150px_auto]">
          <div>
            <select {...register('userId')} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100">
              <option value="">Select teammate</option>
              {availableUsers.map((user) => <option key={user.id} value={user.id}>{user.name} - {user.email}</option>)}
            </select>
            {errors.userId && <p className="mt-1 text-sm text-red-600">{errors.userId.message}</p>}
          </div>
          <select {...register('role')} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-indigo-100">
            <option value="MEMBER">Member</option>
            <option value="LEAD">Lead</option>
          </select>
          <button disabled={busy || availableUsers.length === 0} className="flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60" title="Add member">
            <UserPlus className="h-4 w-4" />Add
          </button>
        </form>
      )}

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {members.map((member) => (
          <div key={member.userId} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <UserAvatar user={member.user} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{member.user?.name || 'Unknown user'}</p>
              <p className="truncate text-xs text-slate-500">{member.user?.email || member.userId}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${roleClasses[member.role]}`}>{member.role}</span>
            {canManage && member.userId !== ownerId && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => mutations.updateMember.mutate({ userId: member.userId, role: member.role === 'LEAD' ? 'MEMBER' : 'LEAD' })}
                  className="rounded-md p-2 text-slate-500 hover:bg-white hover:text-accent"
                  title={member.role === 'LEAD' ? 'Make member' : 'Make lead'}
                >
                  <Shield className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => window.confirm('Remove this member from the project?') && mutations.removeMember.mutate(member.userId)}
                  className="rounded-md p-2 text-slate-500 hover:bg-white hover:text-red-600"
                  title="Remove member"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};