import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowsClockwise,
  Books,
  CalendarBlank,
  ChalkboardTeacher,
  ClipboardText,
  ClockCounterClockwise,
  FileText,
  List,
  Scales,
  ShieldCheck,
  SignOut,
  SquaresFour,
  Trophy,
  UsersThree,
  X,
} from '@phosphor-icons/react';
import { AcadVaultLogo } from '@/components/AcadVaultLogo';
import { Badge } from '@/components/ui/badge';
import { IdleWarningModal } from '@/components/IdleWarningModal';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/database';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; weight?: 'duotone' | 'bold' | 'regular' }>;
  end?: boolean;
  section?: string;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  student: [
    { to: '/student', label: 'Dashboard', icon: SquaresFour, end: true, section: 'Overview' },
    { to: '/student/courses', label: 'My Courses', icon: Books, section: 'Overview' },
    { to: '/student/results', label: 'My Results', icon: Trophy, section: 'Overview' },
  ],
  lecturer: [
    {
      to: '/lecturer',
      label: 'Assigned Courses',
      icon: Books,
      end: true,
      section: 'Teaching',
    },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: SquaresFour, end: true, section: 'Overview' },
    { to: '/admin/students', label: 'Students', icon: UsersThree, section: 'Directory' },
    { to: '/admin/lecturers', label: 'Lecturers', icon: ChalkboardTeacher, section: 'Directory' },
    { to: '/admin/courses', label: 'Courses', icon: Books, section: 'Academics' },
    { to: '/admin/sessions', label: 'Sessions & Levels', icon: CalendarBlank, section: 'Academics' },
    { to: '/admin/assignments', label: 'Assign Courses', icon: ClipboardText, section: 'Academics' },
    {
      to: '/admin/registrations',
      label: 'Registrations',
      icon: FileText,
      section: 'Academics',
    },
    { to: '/admin/results', label: 'Results Control', icon: ShieldCheck, section: 'Governance' },
    {
      to: '/admin/audit-log',
      label: 'Audit Log',
      icon: ClockCounterClockwise,
      section: 'Governance',
    },
    { to: '/admin/grade-scale', label: 'Grade Scale', icon: Scales, section: 'Governance' },
  ],
};

function getInitials(name: string): string {
  const parts = name
    .replace(/^(Dr\.|Prof\.|Mr\.|Mrs\.|Ms\.)\s+/i, '')
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase();
}

export function AppShell() {
  const { user, logout, resetDemoData } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems = NAV_BY_ROLE[user.role];

  const sections = navItems.reduce<Array<{ name: string; items: NavItem[] }>>((acc, item) => {
    const secName = item.section ?? 'Menu';
    const existing = acc.find((s) => s.name === secName);
    if (existing) existing.items.push(item);
    else acc.push({ name: secName, items: [item] });
    return acc;
  }, []);

  const currentNav =
    navItems.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) ?? null;

  const pageTitle = location.pathname.startsWith('/lecturer/course/')
    ? 'Course Score Sheet'
    : currentNav?.label ?? 'AcadVault';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadgeVariant =
    user.role === 'admin' ? 'default' : user.role === 'lecturer' ? 'warning' : 'success';

  const initials = getInitials(user.full_name);

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200/80 bg-white">
      {/* Custom Brand Logo */}
      <div className="flex h-16 items-center justify-between px-5">
        <AcadVaultLogo size="md" subtitle="Computer Science" />
        <button
          type="button"
          className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" weight="bold" />
        </button>
      </div>

      {/* Navigation with Phosphor Duotone Icons */}
      <nav
        className="flex-1 space-y-5 overflow-y-auto px-3.5 py-4"
        aria-label="Main navigation"
      >
        {sections.map((section) => (
          <div key={section.name} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {section.name}
            </p>
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all',
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm shadow-slate-900/15'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        weight="duotone"
                        className={cn(
                          'h-[18px] w-[18px] shrink-0 transition-colors',
                          isActive ? 'text-indigo-300' : 'text-slate-400 group-hover:text-indigo-600'
                        )}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Profile Card */}
      <div className="border-t border-slate-100 p-3.5">
        <div className="mb-2.5 flex items-center gap-3 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-xs font-bold text-indigo-700">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900">{user.full_name}</p>
            <p className="truncate font-mono text-[11px] text-slate-500">
              {user.matric_no ?? user.staff_no ?? user.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={resetDemoData}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            title="Reset demo data to initial seed"
          >
            <ArrowsClockwise className="h-3.5 w-3.5" weight="bold" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
          >
            <SignOut className="h-3.5 w-3.5" weight="duotone" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F6FA]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[82vw] shadow-2xl">{sidebarContent}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/70 bg-[#F4F6FA]/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl bg-white p-2 text-slate-600 shadow-xs ring-1 ring-slate-200/70 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <List className="h-5 w-5" weight="bold" />
            </button>
            <h1 className="font-display text-lg font-extrabold text-slate-900">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant={roleBadgeVariant} className="capitalize">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {user.role}
            </Badge>
            <div className="hidden items-center gap-2.5 rounded-full bg-white py-1 pl-3 pr-1.5 shadow-xs ring-1 ring-slate-200/80 sm:flex">
              <div className="text-right">
                <p className="text-xs font-bold leading-tight text-slate-900">{user.full_name}</p>
              </div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <IdleWarningModal />
    </div>
  );
}
