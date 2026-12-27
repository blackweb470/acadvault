import React, { useState } from 'react';
import { Plus, Search, Trash2, Upload } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAdminMutations, useAdminProfiles, useLevels } from '@/hooks/useQueries';
import { parseStudentsCsv } from '@/lib/csv';

export function AdminStudents() {
  const { data: students = [], isLoading } = useAdminProfiles('student');
  const { data: levels = [100, 200, 300, 400, 500, 600] } = useLevels();
  const { createProfile, deleteProfile, bulkImportStudents } = useAdminMutations();

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Add student form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [matricNo, setMatricNo] = useState('');
  const [level, setLevel] = useState('300');
  const [formError, setFormError] = useState<string | null>(null);

  // CSV import
  const [csvText, setCsvText] = useState(
    'matric_no,full_name,email,level\nCSC/2023/021,Chidi Okonkwo,student21@acadvault.edu,300\nCSC/2023/022,Aisha Mohammed,student22@acadvault.edu,400'
  );
  const [csvErrors, setCsvErrors] = useState<string[]>([]);

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.full_name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.matric_no ?? '').toLowerCase().includes(q);
    const matchesLevel = levelFilter === 'all' || String(s.level) === levelFilter;
    return matchesQuery && matchesLevel;
  });

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      await createProfile.mutateAsync({
        role: 'student',
        full_name: fullName,
        email,
        matric_no: matricNo,
        level: Number(level),
      });
      setAddOpen(false);
      setFullName('');
      setEmail('');
      setMatricNo('');
      setFeedback({ type: 'success', text: 'Student account created (default password: password123).' });
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result ?? ''));
    };
    reader.readAsText(file);
  };

  const handleCsvImport = async () => {
    setCsvErrors([]);
    const parsed = parseStudentsCsv(csvText, levels);
    if (parsed.errors.length > 0 && parsed.rows.length === 0) {
      setCsvErrors(parsed.errors);
      return;
    }

    const result = await bulkImportStudents.mutateAsync(parsed.rows);
    const combinedErrors = [...parsed.errors, ...result.skipped];
    if (combinedErrors.length > 0) {
      setCsvErrors(combinedErrors);
    }
    if (result.imported > 0) {
      setFeedback({
        type: 'success',
        text: `Imported ${result.imported} student(s).${
          combinedErrors.length > 0 ? ` ${combinedErrors.length} row(s) skipped.` : ''
        }`,
      });
      if (combinedErrors.length === 0) setCsvOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manage Students</h2>
          <p className="text-sm text-slate-600">
            Create individual student accounts or bulk import via CSV.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => { setCsvErrors([]); setCsvOpen(true); }}>
            <Upload className="h-4 w-4" /> Bulk CSV Import
          </Button>
          <Button onClick={() => { setFormError(null); setAddOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Student
          </Button>
        </div>
      </div>

      {feedback && <Alert variant={feedback.type}>{feedback.text}</Alert>}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Students ({filtered.length})</CardTitle>
            <CardDescription>Showing all departmental student records.</CardDescription>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search name, matric, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 sm:w-60"
              />
            </div>
            <Select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="sm:w-36"
              aria-label="Filter by level"
            >
              <option value="all">All Levels</option>
              {levels.map((lvl) => (
                <option key={lvl} value={String(lvl)}>
                  {lvl} Level
                </option>
              ))}
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading students...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Matric No</TableHead>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((stu) => (
                  <TableRow key={stu.id}>
                    <TableCell className="font-mono text-xs font-semibold">
                      {stu.matric_no}
                    </TableCell>
                    <TableCell className="font-medium">{stu.full_name}</TableCell>
                    <TableCell className="text-slate-600">{stu.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{stu.level}L</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${stu.full_name}`}
                        onClick={() => deleteProfile.mutate(stu.id)}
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

      {/* Add Student Dialog */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create Student Account"
        description="Creates both auth credentials and student profile."
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="space-y-1.5">
            <Label htmlFor="stu-name">Full Name</Label>
            <Input
              id="stu-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Adebayo Samuel"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="stu-email">Email Address</Label>
            <Input
              id="stu-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@acadvault.edu"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="stu-matric">Matric Number</Label>
              <Input
                id="stu-matric"
                required
                value={matricNo}
                onChange={(e) => setMatricNo(e.target.value)}
                placeholder="CSC/2023/021"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stu-level">Level</Label>
              <Select id="stu-level" value={level} onChange={(e) => setLevel(e.target.value)}>
                {levels.map((lvl) => (
                  <option key={lvl} value={String(lvl)}>
                    {lvl} Level
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createProfile.isPending}>
              Create Student
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Bulk CSV Import Dialog */}
      <Dialog
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        title="Bulk CSV Student Import"
        description="Upload a .csv file or paste CSV rows with columns: matric_no, full_name, email, level."
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="csv-file">Upload CSV File (optional)</Label>
            <Input id="csv-file" type="file" accept=".csv,text/csv" onChange={handleCsvFile} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="csv-textarea">CSV Content</Label>
            <textarea
              id="csv-textarea"
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-md border border-input bg-white p-2.5 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          {csvErrors.length > 0 && (
            <Alert variant="error">
              <p className="font-semibold">Import warnings/errors:</p>
              <ul className="mt-1 list-disc pl-4 text-xs">
                {csvErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </Alert>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCsvOpen(false)}>
              Close
            </Button>
            <Button onClick={handleCsvImport} disabled={bulkImportStudents.isPending}>
              Import Students
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
