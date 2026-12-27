import { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useAdminAssignments,
  useAdminCourseScores,
  useAdminMutations,
} from '@/hooks/useQueries';

export function AdminResultsControl() {
  const { data: assignments = [], isLoading } = useAdminAssignments();
  const { setResultsStatus } = useAdminMutations();

  const [previewTarget, setPreviewTarget] = useState<{
    courseId: string;
    sessionId: string;
    label: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: previewRows = [] } = useAdminCourseScores(
    previewTarget?.courseId,
    previewTarget?.sessionId
  );

  const handleToggle = async (
    courseId: string,
    sessionId: string,
    courseCode: string,
    changes: { is_published?: boolean; is_locked?: boolean }
  ) => {
    const count = await setResultsStatus.mutateAsync({ courseId, sessionId, changes });
    const actionLabel =
      changes.is_published !== undefined
        ? changes.is_published
          ? 'published'
          : 'unpublished'
        : changes.is_locked
          ? 'locked'
          : 'unlocked';
    setFeedback(
      `${courseCode}: ${count} score record(s) ${actionLabel}. Changes logged to Audit Log.`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Results Control</h2>
        <p className="text-sm text-slate-600">
          Publish results to students and lock courses to prevent further lecturer edits.
        </p>
      </div>

      <Alert variant="info">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <ShieldAlert className="h-4 w-4" /> Separation of Duties:
        </span>{' '}
        Administrators have read-only visibility into CA/Exam scores and can only publish or lock
        results. Score entry is strictly restricted to the assigned lecturer.
      </Alert>

      {feedback && <Alert variant="success">{feedback}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Course Result Controls</CardTitle>
          <CardDescription>Manage publication and lock state per course and session.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading courses...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead>Lecturer</TableHead>
                  <TableHead>Scored</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead className="text-right">Controls</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.map((item) => {
                  const allPublished =
                    item.scoredCount > 0 && item.publishedCount === item.scoredCount;
                  const allLocked = item.scoredCount > 0 && item.lockedCount === item.scoredCount;
                  return (
                    <TableRow key={item.assignment.id}>
                      <TableCell>
                        <div className="font-semibold">{item.course.code}</div>
                        <div className="text-xs text-slate-500">{item.course.title}</div>
                      </TableCell>
                      <TableCell>{item.session.name}</TableCell>
                      <TableCell>{item.lecturer.full_name}</TableCell>
                      <TableCell>
                        {item.scoredCount} / {item.enrolledCount}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant={allPublished ? 'success' : 'secondary'}>
                            {allPublished ? 'Published' : 'Unpublished'}
                          </Badge>
                          <Badge variant={allLocked ? 'warning' : 'outline'}>
                            {allLocked ? 'Locked' : 'Unlocked'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setPreviewTarget({
                                courseId: item.course.id,
                                sessionId: item.session.id,
                                label: `${item.course.code} — ${item.course.title} (${item.session.name})`,
                              })
                            }
                          >
                            View Scores
                          </Button>
                          <Button
                            size="sm"
                            variant={allPublished ? 'outline' : 'default'}
                            disabled={item.scoredCount === 0}
                            onClick={() =>
                              handleToggle(item.course.id, item.session.id, item.course.code, {
                                is_published: !allPublished,
                              })
                            }
                          >
                            {allPublished ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" /> Unpublish
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" /> Publish
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant={allLocked ? 'secondary' : 'outline'}
                            disabled={item.scoredCount === 0}
                            onClick={() =>
                              handleToggle(item.course.id, item.session.id, item.course.code, {
                                is_locked: !allLocked,
                              })
                            }
                          >
                            {allLocked ? (
                              <>
                                <Unlock className="h-3.5 w-3.5" /> Unlock
                              </>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5" /> Lock
                              </>
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Read-only score inspection dialog */}
      <Dialog
        open={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.label ?? 'Course Scores'}
        description="Read-only preview. Administrators cannot edit CA or Exam scores."
        className="max-w-3xl"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Matric No</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>CA</TableHead>
              <TableHead>Exam</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {previewRows.map(({ registration, student, score }) => (
              <TableRow key={registration.id}>
                <TableCell className="font-mono text-xs">{student.matric_no}</TableCell>
                <TableCell>{student.full_name}</TableCell>
                <TableCell>{score ? score.ca_score : '—'}</TableCell>
                <TableCell>{score ? score.exam_score : '—'}</TableCell>
                <TableCell className="font-semibold">{score ? score.total : '—'}</TableCell>
                <TableCell>
                  {score ? (
                    <Badge variant={score.grade === 'F' ? 'destructive' : 'success'}>
                      {score.grade}
                    </Badge>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell>
                  {score ? (
                    <span className="text-xs text-slate-600">
                      {score.is_published ? 'Published' : 'Draft'} ·{' '}
                      {score.is_locked ? 'Locked' : 'Open'}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Not scored</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Dialog>
    </div>
  );
}
