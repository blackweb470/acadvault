import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Books,
  LockKey,
  LockKeyOpen,
  UsersThree,
} from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressRing } from '@/components/ui/progress-ring';
import { useAuth } from '@/hooks/useAuth';
import { useLecturerCourses } from '@/hooks/useQueries';

export function LecturerDashboard() {
  const { user } = useAuth();
  const { data: assignments = [], isLoading } = useLecturerCourses();

  if (!user) return null;

  const totalEnrolled = assignments.reduce((sum, a) => sum + a.enrolledCount, 0);
  const totalScored = assignments.reduce((sum, a) => sum + a.scoredCount, 0);
  const overallPct = totalEnrolled > 0 ? Math.round((totalScored / totalEnrolled) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Lecturer Workspace
        </p>
        <h2 className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
          {user.full_name}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Staff ID: <span className="font-mono font-semibold text-slate-700">{user.staff_no}</span>{' '}
          · Upload and manage CA &amp; Exam scores for your assigned courses.
        </p>
      </div>

      {/* Bento Overview Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bento-shadow flex items-center justify-between rounded-3xl border border-indigo-100 bg-indigo-50/70 p-5">
          <div>
            <p className="text-xs font-semibold text-indigo-900/70">Assigned Courses</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
              {assignments.length}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-xs">
            <Books className="h-6 w-6" weight="duotone" />
          </div>
        </div>

        <div className="bento-shadow flex items-center justify-between rounded-3xl border border-sky-100 bg-sky-50/70 p-5">
          <div>
            <p className="text-xs font-semibold text-sky-900/70">Total Students</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
              {totalEnrolled}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-sky-600 shadow-xs">
            <UsersThree className="h-6 w-6" weight="duotone" />
          </div>
        </div>

        <Card className="flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">Overall Grading</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums">
              {totalScored} / {totalEnrolled}
            </p>
            <p className="text-xs text-slate-400">scores submitted</p>
          </div>
          <ProgressRing
            value={overallPct}
            size={68}
            strokeWidth={7}
            label={`${overallPct}%`}
            labelClassName="text-sm text-slate-900"
            trackClassName="stroke-slate-100"
            indicatorClassName="stroke-emerald-500"
          />
        </Card>
      </div>

      {/* Assigned Course Cards */}
      {isLoading ? (
        <p className="py-10 text-center text-sm text-slate-500">Loading assigned courses...</p>
      ) : assignments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-slate-500">
            No courses have been assigned to you yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {assignments.map((item) => {
            const isLocked = item.lockedCount > 0;
            const isPublished = item.publishedCount > 0;
            const pct =
              item.enrolledCount > 0
                ? Math.round((item.scoredCount / item.enrolledCount) * 100)
                : 0;

            return (
              <Card
                key={item.assignment.id}
                className="flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1 font-mono text-xs font-bold text-indigo-700">
                      <Books className="h-4 w-4" weight="duotone" />
                      {item.course.code}
                    </span>
                    {isLocked ? (
                      <Badge variant="warning">
                        <LockKey className="h-3.5 w-3.5" weight="duotone" /> Locked
                      </Badge>
                    ) : (
                      <Badge variant="success">
                        <LockKeyOpen className="h-3.5 w-3.5" weight="duotone" /> Open
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="mt-3 text-base">{item.course.title}</CardTitle>
                  <CardDescription>
                    {item.session.name} · {item.course.level}L · Sem {item.course.semester} ·{' '}
                    {item.course.credit_units} Units
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 rounded-2xl bg-slate-50/90 p-3.5 ring-1 ring-slate-200/60">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600">Score Entry Progress</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {item.scoredCount} / {item.enrolledCount} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct === 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <Badge variant={isPublished ? 'default' : 'secondary'}>
                      {isPublished ? 'Published' : 'Draft'}
                    </Badge>
                    <Link to={`/lecturer/course/${item.course.id}/${item.session.id}`}>
                      <Button size="sm" variant={isLocked ? 'outline' : 'default'}>
                        {isLocked ? 'View Scores' : 'Enter Scores'}
                        <ArrowRight className="h-3.5 w-3.5" weight="bold" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
