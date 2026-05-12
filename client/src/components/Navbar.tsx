import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { UserAvatar } from './UserAvatar';

export const Navbar = () => {
  const user = useAuthStore((state) => state.user);
  const { logout } = useAuth();

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-sidebar p-6 text-white">
      <div className="text-2xl font-bold tracking-normal">DevTask Board</div>
      <div className="mt-10 flex items-center gap-3 rounded-lg bg-white/10 p-3">
        <UserAvatar user={user} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-slate-300">{user?.email}</p>
        </div>
      </div>
      <button onClick={logout} className="mt-auto flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10" title="Logout">
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </aside>
  );
};
