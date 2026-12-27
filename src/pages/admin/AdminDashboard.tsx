import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Books,
  CalendarBlank,
  ChalkboardTeacher,
  ClipboardText,
  ClockCounterClockwise,
  FileText,
  ShieldCheck,
  UsersThree,
} from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressRing } from '@/components/ui/progress-ring';
import { useAdminAuditLogs, useAdminStats } from '@/hooks/useQueries';
import { formatDateTime } from '@/lib/utils';

export function AdminDashboard() {
  const { data: stats, isLoading } = useAdminStats();
  const { data: auditLogs = [] } = useAdminAuditLogs();

  const cards = [
    {
      label: 'Total Students',
      value: stats?.studentsCount ?? 0,
      icon: UsersThree,
      cardTone: 'border-indigo-100 bg-indigo-50/60',
      iconTone: 'bg-white text-indigo-600',
      to: '/admin/students',
    },
    {
      label: 'Total Lecturers',
      value: stats?.lecturersCount ?? 0,
      icon: ChalkboardTeacher,
      cardTone: 'border-sky-100 bg-sky-50/60',
      iconTone: 'bg-white text-sky-600',
      to: '/admin/lecturers',
    },
    {
      label: 'Department Courses',
      value: stats?.coursesCount ?? 0,
      icon: Books,
      cardTone: 'border-emerald-100 bg-emerald-50/60',
      iconTone: 'bg-white text-emerald-600',
      to: '/admin/courses',
    },
    {
      label: 'Audit Log Entries',
      value: stats?.auditCount ?? 0,
      icon: ClockCounterClockwise,
      cardTone: 'border-amber-100 bg-amber-50/60',
      iconTone: 'bg-white text-amber-600',
      to: '/admin/audit-log',
    },
  ];

  const publishedPct =
    stats && stats.totalScoresCount > 0
      ? Math.round((stats.publishedScoresCount / stats.totalScoresCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Administration &amp; Governance
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
            Department Overview
          </h2>
        </div>
        {stats?.currentSession && (
          <Badge variant="default" className="w-fit gap-1.5 px-3.5 py-1.5 text-xs">
            <CalendarBlank className="h-4 w-4" weight="duotone" />
            Active Session: {stats.currentSession.name}
          </Badge>
        )}
      </div>

      {/* Pastel Bento KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} to={item.to} className="group">
              <div
                className={`bento-shadow rounded-3xl border p-5 transition-all group-hover:-translate-y-0.5 group-hover:shadow-md ${item.cardTone}`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-xs ${item.iconTone}`}
                  >
                    <Icon className="h-6 w-6" weight="duotone" />
                  </div>
                  <ArrowUpRight
                    weight="bold"
                    className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-900"
                  />
                </div>
                <div className="mt-4">
                  <p className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                    {isLoading ? '—' : item.value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">{item.label}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Bento Governance & Activity Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-600" weight="duotone" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Results Publication
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Publish &amp; lock results per course. Score entry remains strictly with lecturers.
            </p>
          </div>

          <div className="my-5 flex items-center justify-center">
            <ProgressRing
              value={publishedPct}
              size={140}
              strokeWidth={12}
              label={`${publishedPct}%`}
              sublabel="Published"
              trackClassName="stroke-indigo-100"
              indicatorClassName="stroke-indigo-600"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-2.5 text-xs">
              <span className="font-medium text-slate-500">Published Scores</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {stats ? `${stats.publishedScoresCount} / ${stats.totalScoresCount}` : '—'}
              </span>
            </div>
            <Link to="/admin/results" className="block">
              <Button className="w-full">Open Results Control</Button>
            </Link>
          </div>
        </Card>

        <div className="grid gap-5 lg:col-span-7">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle>Recent Audit Activity</CardTitle>
                <CardDescription>Latest immutable score &amp; status events.</CardDescription>
              </div>
              <Link to="/admin/audit-log">
                <Button variant="ghost" size="sm" className="text-indigo-600">
                  View All <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {auditLogs.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50/80 px-4 py-2.5 text-xs ring-1 ring-slate-200/60"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{entry.actorName}</p>
                    <p className="truncate text-slate-500">
                      <span className="font-mono">{entry.table_name}</span> · {entry.record_id}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge
                      variant={
                        entry.action === 'INSERT'
                          ? 'success'
                          : entry.action === 'DELETE'
                            ? 'destructive'
                            : 'warning'
                      }
                    >
                      {entry.action}
                    </Badge>
                    <span className="hidden text-[11px] text-slate-400 sm:inline">
                      {formatDateTime(entry.changed_at)}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Quick Actions
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <Link to="/admin/students">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <UsersThree className="h-4 w-4 text-indigo-600" weight="duotone" /> Import
                  Students
                </Button>
              </Link>
              <Link to="/admin/assignments">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <ClipboardText className="h-4 w-4 text-sky-600" weight="duotone" /> Assign Courses
                </Button>
              </Link>
              <Link to="/admin/registrations">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <FileText className="h-4 w-4 text-emerald-600" weight="duotone" /> Registrations
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
