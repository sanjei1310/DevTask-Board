import type { User } from '../types';

interface Props {
  user?: User | null;
  size?: 'sm' | 'md';
}

export const UserAvatar = ({ user, size = 'md' }: Props) => {
  const dimension = size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm';
  const initials = user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <div className={`${dimension} flex items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700`} title={user?.name || 'Unassigned'}>
      {initials}
    </div>
  );
};
