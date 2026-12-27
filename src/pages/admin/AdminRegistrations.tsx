import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useAdminMutations,
  useAdminProfiles,
  useAdminRegistrations,
  useCourses,
  useSessions,
} from '@/hooks/useQueries';

export function AdminRegistrations() {
  const { data: registrations = [], isLoading } = useAdminRegistrations();
  const { data: students = [] } = useAdminProfiles('student');
  const { data: courses = [] } = useCourses();
  const { data: sessions = [] } = useSessions();
  const { registerStudent, deleteRegistration } = useAdminMutations();

  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const activeSessionId = sessionId || sessions.find((s) => s.is_current)?.id || sessions[0]?.id || '';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!studentId || !courseId || !activeSessionId) return;
    try {
      await registerStudent.mutateAsync({ studentId, courseId, sessionId: activeSessionId });
      setFeedback({ type: 'success', text: 'Student registered for course.' });
    } catch (err) {
      setFeedback({ type: 'error', text: (err as Error).message });
    }
  };

  const filtered = registrations.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.student.full_name.toLowerCase().includes(q) ||
      (r.student.matric_no ?? '').toLowerCase().includes(q) ||
      r.course.code.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Student Course Registrations</h2>
        <p className="text-sm text-slate-600">
          Enroll students in departmental courses for an academic session.
        </p>
      </div>

      {feedback && <Alert variant={feedback.type}>{feedback.text}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Register Student for a Course</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="grid gap-3 sm:grid-cols-4 sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="reg-session">Session</Label>
              <Select
                id="reg-session"
                value={activeSessionId}
                onChange={(e) => setSessionId(e.target.value)}
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-student">Student</Label>
              <Select
                id="reg-student"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              >
                <option value="">Select student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.matric_no} — {s.full_name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-course">Course</Label>
              <Select
                id="reg-course"
                required
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
              >
                <option value="">Select course...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </Select>
            </div>

            <Button type="submit" disabled={registerStudent.isPending}>
              <Plus className="h-4 w-4" /> Register
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Registrations ({filtered.length})</CardTitle>
            <CardDescription>All active student course enrollments.</CardDescription>
          </div>
          <Input
            placeholder="Filter by student, matric, or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:w-72"
          />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading registrations...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Session</TableHead>
                  <TableHead>Matric No</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Score Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.slice(0, 50).map(({ registration, student, course, session, score }) => (
                  <TableRow key={registration.id}>
                    <TableCell>{session.name}</TableCell>
                    <TableCell className="font-mono text-xs font-semibold">
                      {student.matric_no}
                    </TableCell>
                    <TableCell>{student.full_name}</TableCell>
                    <TableCell className="font-medium">{course.code}</TableCell>
                    <TableCell>
                      {score ? (
                        <Badge variant={score.is_published ? 'success' : 'secondary'}>
                          {score.is_published ? 'Published' : 'Draft'} ({score.grade})
                        </Badge>
                      ) : (
                        <Badge variant="outline">No Score</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove registration`}
                        onClick={() => deleteRegistration.mutate(registration.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {filtered.length > 50 && (
            <p className="mt-3 text-center text-xs text-slate-500">
              Showing first 50 of {filtered.length} registrations. Use search to narrow down.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
