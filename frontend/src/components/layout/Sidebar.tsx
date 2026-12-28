import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Cake,
  MessageSquare,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/dashboard/devotees', icon: Users, label: 'Devotees' },
  { to: '/dashboard/events', icon: Cake, label: 'Birthdays & Events' },
  { to: '/dashboard/ai-chat', icon: MessageSquare, label: 'AI Chat' },
];

const adminItems: typeof navItems = [];

const superAdminItems = [
  { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
  { to: '/dashboard/audit-logs', icon: Shield, label: 'Audit Logs' },
];

export default function Sidebar({ collapsed, onToggle, onNavigate }: SidebarProps) {
  const { isAdmin, isSuperAdmin } = useAuth();
  const location = useLocation();

  const isActive = (to: string) => {
    if (to === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(to);
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-30 flex h-screen flex-col transition-all duration-300 lg:left-3 lg:top-3 lg:h-[calc(100vh-24px)] lg:rounded-[26px] lg:shadow-[0_30px_60px_-30px_rgba(20,23,43,.8)]',
        collapsed ? 'w-16' : 'w-64',
        'bg-[#14172b]'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center px-5 pt-7 pb-2', collapsed && 'justify-center px-2 pt-5')}>
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="ISKCON" className="size-10 shrink-0 rounded-[11px] object-contain bg-white/10" />
            <div>
              <h1 className="text-[17px] font-bold tracking-[-0.03em] text-white">Terkadamba</h1>
              <p className="text-[11px] text-white/40">BACE Database</p>
            </div>
          </div>
        ) : (
          <img src="/logo.png" alt="ISKCON" className="size-9 shrink-0 rounded-[11px] object-contain bg-white/10" />
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 px-3 pt-6">
        {!collapsed && (
          <div className="px-4 pb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-white/30">
            Menu
          </div>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className="relative block"
              onClick={onNavigate}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-[12px] bg-white/[.09]"
                  transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                >
                  <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-lime shadow-[0_0_12px_rgba(247,201,72,.8)]" />
                </motion.div>
              )}
              {!active && (
                <span className="absolute inset-0 scale-95 rounded-[12px] bg-white/0 transition-all duration-300 group-hover:scale-100 group-hover:bg-white/[.05]" />
              )}
              <div
                className={cn(
                  'group relative flex h-10 items-center gap-3 rounded-[12px] px-4 text-[14px] font-medium transition-colors',
                  active
                    ? 'text-white'
                    : 'text-white/50 hover:text-white',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Icon className="size-[18px] shrink-0" strokeWidth={1.7} />
                {!collapsed && <span className="relative">{item.label}</span>}
              </div>
            </NavLink>
          );
        })}
        {isAdmin && (
          <>
            {!collapsed && (
              <div className="px-4 pb-2 pt-5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/30">
                Admin
              </div>
            )}
            {collapsed && <div className="my-3 mx-1 border-t border-white/10" />}
            {adminItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="relative block"
                  onClick={onNavigate}
                >
                  {active && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-[12px] bg-white/[.09]"
                      transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                    >
                      <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-lime shadow-[0_0_12px_rgba(247,201,72,.8)]" />
                    </motion.div>
                  )}
                  <div
                    className={cn(
                      'group relative flex h-10 items-center gap-3 rounded-[12px] px-4 text-[14px] font-medium transition-colors',
                      active
                        ? 'text-white'
                        : 'text-white/50 hover:text-white',
                      collapsed && 'justify-center px-2'
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" strokeWidth={1.7} />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                </NavLink>
              );
            })}
          </>
        )}
        {isSuperAdmin && (
          <>
            {!collapsed && (
              <div className="px-4 pb-2 pt-5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/30">
                Super Admin
              </div>
            )}
            {collapsed && <div className="my-3 mx-1 border-t border-white/10" />}
            {superAdminItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="relative block"
                  onClick={onNavigate}
                >
                  {active && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-[12px] bg-white/[.09]"
                      transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                    >
                      <span className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-lime shadow-[0_0_12px_rgba(247,201,72,.8)]" />
                    </motion.div>
                  )}
                  <div
                    className={cn(
                      'group relative flex h-10 items-center gap-3 rounded-[12px] px-4 text-[14px] font-medium transition-colors',
                      active
                        ? 'text-white'
                        : 'text-white/50 hover:text-white',
                      collapsed && 'justify-center px-2'
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" strokeWidth={1.7} />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                </NavLink>
              );
            })}
          </>
        )}
      </nav>

      {/* Bottom: ISKCON quote card + toggle */}
      <div className="mt-auto px-3 pb-5">
        {!collapsed && (
          <div className="relative mx-1 overflow-hidden rounded-[20px] p-4 text-white shadow-[0_16px_34px_-20px_rgba(44,58,140,.9)]">
            <div
              className="tile-bg grain absolute inset-0 rounded-[20px]"
              style={{
                backgroundImage: 'linear-gradient(160deg,#23307a 0%,#34479f 45%,#5b6fc4 100%)',
              }}
            />
            <div className="relative">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
                Daily Inspiration
              </span>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/90 italic">
                "One who is not disturbed in mind even amidst the threefold miseries... is certainly eligible for liberation."
              </p>
              <p className="mt-1.5 text-[11px] text-lime/80">— BG 2.15</p>
            </div>
          </div>
        )}
        <div className="mt-3 border-t border-white/10 pt-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className={cn(
              'w-full text-white/40 hover:text-white hover:bg-white/[.06]',
              collapsed && 'px-2'
            )}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            {!collapsed && <span className="ml-2">Collapse</span>}
          </Button>
        </div>
      </div>
    </aside>
  );
}
