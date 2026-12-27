import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAdminMutations, useAdminProfiles } from '@/hooks/useQueries';

export function AdminLecturers() {
  const { data: lecturers = [], isLoading } = useAdminProfiles('lecturer');
  const { createProfile, deleteProfile } = useAdminMutations();

  const [addOpen, setAddOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [staffNo, setStaffNo] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      await createProfile.mutateAsync({
        role: 'lecturer',
        full_name: fullName,
        email,
        staff_no: staffNo,
      });
      setAddOpen(false);
      setFullName('');
      setEmail('');
      setStaffNo('');
      setFeedback('Lecturer account created (default password: password123).');
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manage Lecturers</h2>
          <p className="text-sm text-slate-600">
            Create and manage departmental lecturer accounts.
          </p>
        </div>
        <Button onClick={() => { setFormError(null); setAddOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Lecturer
        </Button>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Lecturers ({lecturers.length})</CardTitle>
          <CardDescription>Academic staff eligible for course assignments.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading lecturers...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff No</TableHead>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lecturers.map((lec) => (
                  <TableRow key={lec.id}>
                    <TableCell className="font-mono text-xs font-semibold">
                      {lec.staff_no}
                    </TableCell>
                    <TableCell className="font-medium">{lec.full_name}</TableCell>
                    <TableCell className="text-slate-600">{lec.email}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${lec.full_name}`}
                        onClick={() => deleteProfile.mutate(lec.id)}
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

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create Lecturer Account"
        description="Creates both auth credentials and lecturer profile."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="space-y-1.5">
            <Label htmlFor="lec-name">Full Name</Label>
            <Input
              id="lec-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Dr. Musa Abdullahi"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lec-email">Email Address</Label>
            <Input
              id="lec-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="musa.abdullahi@acadvault.edu"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lec-staff">Staff Number</Label>
            <Input
              id="lec-staff"
              required
              value={staffNo}
              onChange={(e) => setStaffNo(e.target.value)}
              placeholder="STF/CSC/004"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createProfile.isPending}>
              Create Lecturer
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
