import { useNavigate } from 'react-router-dom';
import { LogOut, User, Menu, Search, Bell } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <header className="flex items-center gap-3 px-4 pt-5 md:px-8 md:pt-7">
      <button
        onClick={onMenuClick}
        className="grid size-10 place-items-center rounded-full bg-white/70 text-ink lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>

      {/* Search bar placeholder */}
      <div className="flex h-11 w-full max-w-[400px] items-center gap-3 rounded-full bg-white/75 px-4 text-[14px] text-ink-3 shadow-[0_1px_0_rgba(255,255,255,.8)_inset] backdrop-blur">
        <Search className="size-[17px]" />
        <span className="hidden sm:inline">Hare Krishna!</span>
        <span className="sm:hidden">Search...</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        {/* Live time */}
        <span className="hidden items-center gap-2 rounded-full bg-white/60 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-2 backdrop-blur xl:flex">
          <span className="pulse size-1.5 rounded-full bg-go text-go" />
          ISKCON Jia Sarai
        </span>

        {/* Notifications */}
        <button
          className="relative grid size-11 place-items-center rounded-full bg-white/75 text-ink-2 backdrop-blur transition hover:bg-white hover:text-ink"
          aria-label="Notifications"
        >
          <Bell className="size-[18px]" />
        </button>

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2.5 rounded-full px-1 py-1 transition hover:bg-white/50">
              <div className="hidden text-right leading-tight sm:block">
                <div className="text-[13px] font-semibold text-ink">{user?.name}</div>
                <div className="text-[11px] text-ink-3 capitalize">{user?.role}</div>
              </div>
              <span className="grid size-10 place-items-center rounded-full bg-indigo text-[13px] font-semibold text-white ring-2 ring-lime ring-offset-2 ring-offset-page">
                {initials}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-2xl border-line bg-cream p-1.5 shadow-[0_20px_40px_-18px_rgba(18,19,22,.35)]">
            <DropdownMenuLabel className="px-3 py-2">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-ink-3">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-line" />
            <DropdownMenuItem onClick={() => navigate('/dashboard/settings')} className="rounded-xl px-3 py-2 hover:bg-page">
              <User className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-line" />
            <DropdownMenuItem onClick={handleLogout} className="rounded-xl px-3 py-2 text-alert hover:bg-alert-soft focus:text-alert">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
