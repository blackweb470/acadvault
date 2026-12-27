import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Save } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useGradeScale, useLecturerRoster, useUpsertScoreMutation } from '@/hooks/useQueries';
import { computeScoreFields, validateScoreInput } from '@/lib/grading';

interface RowDraft {
  ca: string;
  exam: string;
  dirty: boolean;
  saved?: boolean;
  error?: string;
}

export function LecturerCourseScores() {
  const { courseId, sessionId } = useParams<{ courseId: string; sessionId: string }>();
  const { data, isLoading, error } = useLecturerRoster(courseId, sessionId);
  const { data: gradeScale } = useGradeScale();
  const upsertMutation = useUpsertScoreMutation();

  const [drafts, setDrafts] = useState<Record<string, RowDraft>>({});
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [savingAll, setSavingAll] = useState(false);

  useEffect(() => {
    if (!data) return;
    const initial: Record<string, RowDraft> = {};
    for (const row of data.rows) {
      initial[row.registration.id] = {
        ca: row.score ? String(row.score.ca_score) : '',
        exam: row.score ? String(row.score.exam_score) : '',
        dirty: false,
      };
    }
    setDrafts(initial);
  }, [data]);

  const updateField = (regId: string, field: 'ca' | 'exam', value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [regId]: {
        ...(prev[regId] ?? { ca: '', exam: '', dirty: false }),
        [field]: value,
        dirty: true,
        saved: false,
        error: undefined,
      },
    }));
  };

  const saveSingleRow = async (regId: string) => {
    const draft = drafts[regId];
    if (!draft) return;

    const caNum = draft.ca.trim() === '' ? NaN : Number(draft.ca);
    const examNum = draft.exam.trim() === '' ? NaN : Number(draft.exam);
    const check = validateScoreInput(caNum, examNum);

    if (!check.valid) {
      setDrafts((prev) => ({
        ...prev,
        [regId]: { ...prev[regId], error: check.caError ?? check.examError },
      }));
      return;
    }

    try {
      await upsertMutation.mutateAsync({
        registrationId: regId,
        caScore: caNum,
        examScore: examNum,
      });
      setDrafts((prev) => ({
        ...prev,
        [regId]: { ...prev[regId], dirty: false, saved: true, error: undefined },
      }));
    } catch (err) {
      setDrafts((prev) => ({
        ...prev,
        [regId]: { ...prev[regId], error: (err as Error).message },
      }));
    }
  };

  const saveAllDirty = async () => {
    setBanner(null);
    const dirtyIds = Object.entries(drafts)
      .filter(([, d]) => d.dirty && (d.ca.trim() !== '' || d.exam.trim() !== ''))
      .map(([id]) => id);

    if (dirtyIds.length === 0) {
      setBanner({ type: 'error', text: 'No modified scores to save.' });
      return;
    }

    setSavingAll(true);
    let savedCount = 0;
    let errorCount = 0;

    for (const regId of dirtyIds) {
      const draft = drafts[regId];
      const caNum = draft.ca.trim() === '' ? NaN : Number(draft.ca);
      const examNum = draft.exam.trim() === '' ? NaN : Number(draft.exam);
      const check = validateScoreInput(caNum, examNum);
      if (!check.valid) {
        errorCount++;
        setDrafts((prev) => ({
          ...prev,
          [regId]: { ...prev[regId], error: check.caError ?? check.examError },
        }));
        continue;
      }

      try {
        await upsertMutation.mutateAsync({
          registrationId: regId,
          caScore: caNum,
          examScore: examNum,
        });
        savedCount++;
        setDrafts((prev) => ({
          ...prev,
          [regId]: { ...prev[regId], dirty: false, saved: true, error: undefined },
        }));
      } catch (err) {
        errorCount++;
        setDrafts((prev) => ({
          ...prev,
          [regId]: { ...prev[regId], error: (err as Error).message },
        }));
      }
    }

    setSavingAll(false);
    if (errorCount > 0) {
      setBanner({
        type: 'error',
        text: `Saved ${savedCount} score(s); ${errorCount} row(s) had validation errors.`,
      });
    } else {
      setBanner({
        type: 'success',
        text: `Successfully saved ${savedCount} score(s). All changes were recorded in the audit log.`,
      });
    }
  };

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-slate-500">Loading course roster...</p>;
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link to="/lecturer">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Back to Assigned Courses
          </Button>
        </Link>
        <Alert variant="error">
          {(error as Error)?.message ?? 'Unable to load this course.'}
        </Alert>
      </div>
    );
  }

  const { course, session, rows, isLocked } = data;
  const dirtyCount = Object.values(drafts).filter((d) => d.dirty).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            to="/lecturer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Assigned Courses
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700">
              {course.code}
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-900">{course.title}</h2>
          </div>
          <p className="text-sm text-slate-500">
            {session.name} Session · {course.level} Level · Semester {course.semester} ·{' '}
            {course.credit_units} Credit Units
          </p>
        </div>

        {!isLocked && (
          <Button onClick={saveAllDirty} disabled={savingAll || dirtyCount === 0}>
            <Save className="h-4 w-4" />
            {savingAll ? 'Saving...' : `Save & Submit${dirtyCount > 0 ? ` (${dirtyCount})` : ''}`}
          </Button>
        )}
      </div>

      {isLocked && (
        <Alert variant="warning">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Lock className="h-4 w-4" /> Course Results Locked:
          </span>{' '}
          An administrator has locked results for this course. Scores are now read-only.
        </Alert>
      )}

      {banner && <Alert variant={banner.type}>{banner.text}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Enrolled Students ({rows.length})</CardTitle>
          <CardDescription>
            Enter CA (0–30) and Exam (0–70). Total and Grade are calculated live from the
            departmental grade scale.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Matric No</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead className="w-28">CA (0–30)</TableHead>
                <TableHead className="w-28">Exam (0–70)</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Status</TableHead>
                {!isLocked && <TableHead className="text-right">Action</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ registration, student, score }) => {
                const draft = drafts[registration.id] ?? { ca: '', exam: '', dirty: false };
                const caNum = draft.ca.trim() === '' ? NaN : Number(draft.ca);
                const examNum = draft.exam.trim() === '' ? NaN : Number(draft.exam);
                const validPreview = validateScoreInput(caNum, examNum);
                const preview = validPreview.valid
                  ? computeScoreFields(caNum, examNum, gradeScale)
                  : null;

                return (
                  <TableRow key={registration.id}>
                    <TableCell className="font-mono text-xs font-semibold text-slate-700">
                      {student.matric_no}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-slate-900">{student.full_name}</div>
                      {draft.error && (
                        <p className="mt-1 text-xs font-medium text-rose-600">{draft.error}</p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min={0}
                        max={30}
                        step="0.5"
                        aria-label={`CA score for ${student.full_name}`}
                        disabled={isLocked}
                        value={draft.ca}
                        onChange={(e) => updateField(registration.id, 'ca', e.target.value)}
                        className={`h-9 tabular-nums ${
                          draft.ca !== '' && validPreview.caError ? 'border-rose-500' : ''
                        }`}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min={0}
                        max={70}
                        step="0.5"
                        aria-label={`Exam score for ${student.full_name}`}
                        disabled={isLocked}
                        value={draft.exam}
                        onChange={(e) => updateField(registration.id, 'exam', e.target.value)}
                        className={`h-9 tabular-nums ${
                          draft.exam !== '' && validPreview.examError ? 'border-rose-500' : ''
                        }`}
                      />
                    </TableCell>
                    <TableCell className="font-semibold text-slate-900 tabular-nums">
                      {preview ? preview.total : '—'}
                    </TableCell>
                    <TableCell>
                      {preview ? (
                        <Badge variant={preview.grade === 'F' ? 'destructive' : 'success'}>
                          {preview.grade} ({preview.grade_point})
                        </Badge>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {score?.is_locked ? (
                        <Badge variant="warning">Locked</Badge>
                      ) : score?.is_published ? (
                        <Badge variant="default">Published</Badge>
                      ) : score ? (
                        <Badge variant="secondary">Saved Draft</Badge>
                      ) : (
                        <Badge variant="outline">Unscored</Badge>
                      )}
                    </TableCell>
                    {!isLocked && (
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant={draft.dirty ? 'default' : 'outline'}
                          disabled={!draft.dirty}
                          onClick={() => saveSingleRow(registration.id)}
                        >
                          {draft.saved && !draft.dirty ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Saved
                            </>
                          ) : (
                            'Save'
                          )}
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
