import { Award, Download } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/hooks/useAuth';
import { useStudentResults } from '@/hooks/useQueries';
import { getStandingLabel } from '@/lib/grading';
import { downloadResultStatementPdf } from '@/lib/pdf';
import { formatGpa } from '@/lib/utils';

export function StudentResults() {
  const { user } = useAuth();
  const { data, isLoading } = useStudentResults();

  if (!user) return null;

  const groups = data?.groups ?? [];
  const cgpa = data?.cgpa ?? 0;
  const totalUnits = data?.totalUnits ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Academic Results</h2>
          <p className="mt-1 text-sm text-slate-500">
            Official published results grouped by academic session and semester.
          </p>
        </div>
        <Button
          onClick={() => downloadResultStatementPdf(user, groups, cgpa)}
          disabled={groups.length === 0}
        >
          <Download className="h-4 w-4" />
          Download Result Statement (PDF)
        </Button>
      </div>

      {/* Overall CGPA Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 p-6 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
              <Award className="h-6 w-6 text-indigo-300" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Cumulative Grade Point Average
              </p>
              <p className="mt-0.5 font-display text-3xl font-extrabold tabular-nums">
                {isLoading ? '—' : formatGpa(cgpa)}
                <span className="ml-1 text-base font-normal text-indigo-300">/ 5.00</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20">
              {getStandingLabel(cgpa)}
            </span>
            <span className="rounded-full bg-indigo-500/25 px-3 py-1 text-xs font-medium text-indigo-100 ring-1 ring-indigo-400/30">
              {totalUnits} Published Credit Units
            </span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading published results...</p>
      ) : groups.length === 0 ? (
        <Alert variant="info">
          No results have been published for your account yet. Unpublished draft scores remain
          hidden until released by the department.
        </Alert>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <Card key={`${group.session.id}_${group.semester}`}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>
                    {group.session.name} — {group.semester === 1 ? 'First' : 'Second'} Semester
                  </CardTitle>
                  <CardDescription>
                    {group.rows.length} course{group.rows.length === 1 ? '' : 's'} ·{' '}
                    {group.totalUnits} credit units
                  </CardDescription>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-sm font-semibold text-indigo-950 tabular-nums">
                  <span className="text-xs font-medium text-indigo-700">Semester GPA</span>
                  <span className="font-display text-base font-bold text-indigo-700">
                    {formatGpa(group.gpa)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Course Title</TableHead>
                      <TableHead>Units</TableHead>
                      <TableHead>CA (30)</TableHead>
                      <TableHead>Exam (70)</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>GP</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.rows.map(({ course, score }) => (
                      <TableRow key={score.id}>
                        <TableCell className="font-mono text-xs font-semibold text-indigo-700">
                          {course.code}
                        </TableCell>
                        <TableCell className="font-medium text-slate-900">{course.title}</TableCell>
                        <TableCell className="tabular-nums">{course.credit_units}</TableCell>
                        <TableCell className="tabular-nums">{score.ca_score}</TableCell>
                        <TableCell className="tabular-nums">{score.exam_score}</TableCell>
                        <TableCell className="font-semibold text-slate-900 tabular-nums">
                          {score.total}
                        </TableCell>
                        <TableCell>
                          <Badge variant={score.grade === 'F' ? 'destructive' : 'success'}>
                            {score.grade}
                          </Badge>
                        </TableCell>
                        <TableCell className="tabular-nums">{score.grade_point}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
