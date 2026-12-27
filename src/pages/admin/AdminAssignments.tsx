import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  useAdminAssignments,
  useAdminMutations,
  useAdminProfiles,
  useCourses,
  useSessions,
} from '@/hooks/useQueries';

export function AdminAssignments() {
  const { data: assignments = [], isLoading } = useAdminAssignments();
  const { data: courses = [] } = useCourses();
  const { data: lecturers = [] } = useAdminProfiles('lecturer');
  const { data: sessions = [] } = useSessions();
  const { assignCourse, deleteAssignment } = useAdminMutations();

  const [courseId, setCourseId] = useState('');
  const [lecturerId, setLecturerId] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeSessionId = sessionId || sessions.find((s) => s.is_current)?.id || sessions[0]?.id || '';

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !lecturerId || !activeSessionId) return;
    await assignCourse.mutateAsync({
      courseId,
      lecturerId,
      sessionId: activeSessionId,
    });
    setFeedback('Course assignment saved.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Assign Courses</h2>
        <p className="text-sm text-slate-600">
          Assign each course to a lecturer for a given academic session (one lecturer per course per
          session).
        </p>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Assign / Reassign Lecturer</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssign} className="grid gap-3 sm:grid-cols-4 sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="asg-session">Session</Label>
              <Select
                id="asg-session"
                value={activeSessionId}
                onChange={(e) => setSessionId(e.target.value)}
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.is_current ? '(Current)' : ''}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="asg-course">Course</Label>
              <Select
                id="asg-course"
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

            <div className="space-y-1.5">
              <Label htmlFor="asg-lecturer">Lecturer</Label>
              <Select
                id="asg-lecturer"
                required
                value={lecturerId}
                onChange={(e) => setLecturerId(e.target.value)}
              >
                <option value="">Select lecturer...</option>
                {lecturers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.full_name} ({l.staff_no})
                  </option>
                ))}
              </Select>
            </div>

            <Button type="submit" disabled={assignCourse.isPending}>
              <Plus className="h-4 w-4" /> Assign Course
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Assignments ({assignments.length})</CardTitle>
          <CardDescription>
            Lecturers can only access and score students registered in their assigned courses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading assignments...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Session</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Assigned Lecturer</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.map((item) => (
                  <TableRow key={item.assignment.id}>
                    <TableCell className="font-medium">{item.session.name}</TableCell>
                    <TableCell>
                      <span className="font-semibold">{item.course.code}</span> —{' '}
                      {item.course.title}
                    </TableCell>
                    <TableCell>{item.lecturer.full_name}</TableCell>
                    <TableCell>{item.enrolledCount}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove assignment for ${item.course.code}`}
                        onClick={() => deleteAssignment.mutate(item.assignment.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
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
