import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Books,
  DownloadSimple,
  GraduationCap,
  Trophy,
} from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressRing } from '@/components/ui/progress-ring';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/hooks/useAuth';
import { useStudentRegistrations, useStudentResults } from '@/hooks/useQueries';
import { getStandingLabel } from '@/lib/grading';
import { downloadResultStatementPdf } from '@/lib/pdf';
import { formatGpa } from '@/lib/utils';

export function StudentDashboard() {
  const { user } = useAuth();
  const { data: registrations = [], isLoading: loadingRegs } = useStudentRegistrations();
  const { data: results, isLoading: loadingResults } = useStudentResults();

  if (!user) return null;

  const currentCourses = registrations.filter((r) => r.session.is_current);
  const cgpa = results?.cgpa ?? 0;
  const totalPublishedUnits = results?.totalUnits ?? 0;
  const cgpaPercent = Math.min(100, Math.max(0, (cgpa / 5) * 100));

  const publishedScores = results?.groups.flatMap((g) => g.rows.map((r) => r.score)) ?? [];
  const gradeCounts = ['A', 'B', 'C', 'D', 'E', 'F'].map((grade) => ({
    grade,
    count: publishedScores.filter((s) => s.grade === grade).length,
  }));
  const maxGradeCount = Math.max(1, ...gradeCounts.map((g) => g.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Student Academic Overview
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
            Hello, {user.full_name}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono font-semibold text-slate-700">{user.matric_no}</span> ·{' '}
            {user.level} Level · Department of Computer Science
          </p>
        </div>
        <Button
          onClick={() => {
            if (results) downloadResultStatementPdf(user, results.groups, results.cgpa);
          }}
          disabled={!results || results.groups.length === 0}
        >
          <DownloadSimple className="h-4 w-4" weight="bold" />
          Download Result Statement
        </Button>
      </div>

      {/* Pinterest Bento Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="flex flex-col justify-between p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Cumulative GPA
              </p>
              <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                Academic Standing
              </h3>
            </div>
            <Badge variant="default">{getStandingLabel(cgpa)}</Badge>
          </div>

          <div className="my-5 flex items-center justify-center">
            <ProgressRing
              value={loadingResults ? 0 : cgpaPercent}
              size={148}
              strokeWidth={12}
              label={loadingResults ? '—' : formatGpa(cgpa)}
              sublabel="out of 5.00"
              trackClassName="stroke-indigo-100"
              indicatorClassName="stroke-indigo-600"
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-xs">
            <span className="font-medium text-slate-500">Published Courses</span>
            <span className="font-bold text-slate-900 tabular-nums">
              {publishedScores.length} Graded · {totalPublishedUnits} Units
            </span>
          </div>
        </Card>

        <div className="grid gap-5 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bento-shadow rounded-3xl border border-indigo-100 bg-indigo-50/70 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-xs">
                <Books className="h-5 w-5" weight="duotone" />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                {loadingRegs ? '—' : currentCourses.length}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-indigo-900/70">Current Courses</p>
            </div>

            <div className="bento-shadow rounded-3xl border border-emerald-100 bg-emerald-50/70 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-xs">
                <GraduationCap className="h-5 w-5" weight="duotone" />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                {loadingResults ? '—' : totalPublishedUnits}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-emerald-900/70">Published Units</p>
            </div>

            <div className="bento-shadow rounded-3xl border border-sky-100 bg-sky-50/70 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-sky-600 shadow-xs">
                <Trophy className="h-5 w-5" weight="duotone" />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                {currentCourses.reduce((sum, r) => sum + r.course.credit_units, 0)}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-sky-900/70">Registered Units</p>
            </div>
          </div>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Published Grade Distribution
                </h3>
                <p className="text-xs text-slate-500">
                  Breakdown of letter grades across your published courses
                </p>
              </div>
              <Link to="/student/results">
                <Button variant="ghost" size="sm" className="text-indigo-600">
                  Full Results <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
                </Button>
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-6 items-end gap-3">
              {gradeCounts.map(({ grade, count }) => {
                const heightPct = count === 0 ? 10 : Math.max(20, (count / maxGradeCount) * 100);
                const barColor =
                  grade === 'A'
                    ? 'bg-emerald-500'
                    : grade === 'B'
                      ? 'bg-indigo-500'
                      : grade === 'C'
                        ? 'bg-sky-500'
                        : grade === 'F'
                          ? 'bg-rose-400'
                          : 'bg-amber-400';

                return (
                  <div key={grade} className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                      {count}
                    </span>
                    <div className="flex h-20 w-full items-end rounded-xl bg-slate-100/80 p-1">
                      <div
                        className={`w-full rounded-lg transition-all duration-500 ${
                          count === 0 ? 'bg-slate-200/70' : barColor
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-600">{grade}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Current Session Courses</CardTitle>
            <CardDescription>
              Registered courses for the active session and their publication status.
            </CardDescription>
          </div>
          <Link to="/student/courses">
            <Button variant="outline" size="sm">
              View All Courses
              <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loadingRegs ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading courses...</p>
          ) : currentCourses.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No courses registered for the current session.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Course Title</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Result Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentCourses.map(({ registration, course, score }) => (
                  <TableRow key={registration.id}>
                    <TableCell className="font-mono text-xs font-bold text-indigo-700">
                      {course.code}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">{course.title}</TableCell>
                    <TableCell className="tabular-nums">{course.credit_units}</TableCell>
                    <TableCell>{course.semester === 1 ? 'First' : 'Second'}</TableCell>
                    <TableCell>
                      {score ? (
                        <Badge variant="success">
                          Published · {score.grade} ({score.total})
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Pending Publication</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
