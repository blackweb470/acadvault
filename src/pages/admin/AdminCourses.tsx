import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAdminMutations, useCourses, useLevels } from '@/hooks/useQueries';

export function AdminCourses() {
  const { data: courses = [], isLoading } = useCourses();
  const { data: levels = [100, 200, 300, 400, 500, 600] } = useLevels();
  const { createCourse, deleteCourse } = useAdminMutations();

  const [levelFilter, setLevelFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [creditUnits, setCreditUnits] = useState('3');
  const [level, setLevel] = useState('300');
  const [semester, setSemester] = useState('1');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      await createCourse.mutateAsync({
        code,
        title,
        credit_units: Number(creditUnits),
        level: Number(level),
        semester: Number(semester) as 1 | 2,
      });
      setAddOpen(false);
      setCode('');
      setTitle('');
      setFeedback('Course created successfully.');
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  const filteredCourses = courses.filter(
    (c) => levelFilter === 'all' || String(c.level) === levelFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manage Courses</h2>
          <p className="text-sm text-slate-600">Departmental course catalog and credit units.</p>
        </div>
        <Button onClick={() => { setFormError(null); setAddOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Course
        </Button>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Courses ({filteredCourses.length})</CardTitle>
            <CardDescription>All courses offered by the department.</CardDescription>
          </div>
          <Select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="sm:w-36"
            aria-label="Filter courses by level"
          >
            <option value="all">All Levels</option>
            {levels.map((lvl) => (
              <option key={lvl} value={String(lvl)}>
                {lvl} Level
              </option>
            ))}
          </Select>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading courses...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCourses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-semibold">{course.code}</TableCell>
                    <TableCell>{course.title}</TableCell>
                    <TableCell>{course.credit_units}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{course.level}L</Badge>
                    </TableCell>
                    <TableCell>{course.semester === 1 ? 'First' : 'Second'}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${course.code}`}
                        onClick={() => deleteCourse.mutate(course.id)}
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

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Add Department Course">
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="space-y-1.5">
            <Label htmlFor="crs-code">Course Code</Label>
            <Input
              id="crs-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. CSC 406"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="crs-title">Course Title</Label>
            <Input
              id="crs-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Compiler Construction"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="crs-units">Credit Units</Label>
              <Input
                id="crs-units"
                type="number"
                min={1}
                max={6}
                required
                value={creditUnits}
                onChange={(e) => setCreditUnits(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crs-level">Level</Label>
              <Select id="crs-level" value={level} onChange={(e) => setLevel(e.target.value)}>
                {levels.map((lvl) => (
                  <option key={lvl} value={String(lvl)}>
                    {lvl} Level
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crs-sem">Semester</Label>
              <Select id="crs-sem" value={semester} onChange={(e) => setSemester(e.target.value)}>
                <option value="1">1st</option>
                <option value="2">2nd</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createCourse.isPending}>
              Save Course
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
