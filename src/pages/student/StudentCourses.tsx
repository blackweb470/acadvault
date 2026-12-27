import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useStudentRegistrations } from '@/hooks/useQueries';

export function StudentCourses() {
  const { data: registrations = [], isLoading } = useStudentRegistrations();

  const totalUnits = registrations.reduce((sum, r) => sum + r.course.credit_units, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Registered Courses</h2>
        <p className="text-sm text-slate-600">
          Complete list of your course registrations across academic sessions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Course Registrations ({registrations.length})</CardTitle>
          <CardDescription>Total credit units registered: {totalUnits}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading registrations...</p>
          ) : registrations.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              You have no registered courses yet. Contact the departmental admin.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Session</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Course Title</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.map(({ registration, course, session, score }) => (
                  <TableRow key={registration.id}>
                    <TableCell className="font-medium">{session.name}</TableCell>
                    <TableCell className="font-semibold">{course.code}</TableCell>
                    <TableCell>{course.title}</TableCell>
                    <TableCell>{course.level}L</TableCell>
                    <TableCell>{course.semester === 1 ? 'First' : 'Second'}</TableCell>
                    <TableCell>{course.credit_units}</TableCell>
                    <TableCell>
                      {score ? (
                        <Badge variant="success">Published</Badge>
                      ) : (
                        <Badge variant="secondary">In Progress</Badge>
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
