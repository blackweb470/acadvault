import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAdminMutations, useLevels, useSessions } from '@/hooks/useQueries';

export function AdminSessions() {
  const { data: sessions = [], isLoading } = useSessions();
  const { data: levels = [] } = useLevels();
  const { createSession, setCurrentSession, addLevel, deleteLevel } = useAdminMutations();

  const [name, setName] = useState('');
  const [makeCurrent, setMakeCurrent] = useState(false);
  const [newLevel, setNewLevel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await createSession.mutateAsync({ name, is_current: makeCurrent });
      setName('');
      setMakeCurrent(false);
      setSuccess('Academic session added.');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleAddLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const parsed = Number(newLevel);
    try {
      await addLevel.mutateAsync(parsed);
      setNewLevel('');
      setSuccess(`${parsed} Level added and is now available for students and courses.`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDeleteLevel = async (lvl: number) => {
    setError(null);
    setSuccess(null);
    try {
      await deleteLevel.mutateAsync(lvl);
      setSuccess(`${lvl} Level removed.`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">
          Academic Sessions &amp; Levels
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage academic sessions and customize supported program levels (100, 200, 300, 600, 700,
          or more).
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add Academic Session</CardTitle>
            <CardDescription>Create a new session such as 2027/2028.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="session-name">Session Name</Label>
                <Input
                  id="session-name"
                  required
                  placeholder="e.g. 2027/2028"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={makeCurrent}
                    onChange={(e) => setMakeCurrent(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Set as current session
                </label>
                <Button type="submit" disabled={createSession.isPending}>
                  <Plus className="h-4 w-4" /> Add Session
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Academic Levels ({levels.length})</CardTitle>
            <CardDescription>
              Customize levels for undergraduate or postgraduate programs (e.g. 600, 700, 800).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddLevel} className="flex gap-2">
              <Input
                type="number"
                min={100}
                max={9900}
                step={100}
                required
                placeholder="e.g. 700"
                aria-label="New academic level"
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value)}
              />
              <Button type="submit" disabled={addLevel.isPending}>
                <Plus className="h-4 w-4" /> Add Level
              </Button>
            </form>

            <div className="flex flex-wrap gap-2">
              {levels.map((lvl) => (
                <span
                  key={lvl}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-2 text-xs font-semibold text-slate-800"
                >
                  {lvl} Level
                  <button
                    type="button"
                    onClick={() => handleDeleteLevel(lvl)}
                    aria-label={`Remove ${lvl} Level`}
                    className="rounded-full p-0.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Sessions ({sessions.length})</CardTitle>
          <CardDescription>Only one session can be active at a time.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading sessions...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Session</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((ses) => (
                  <TableRow key={ses.id}>
                    <TableCell className="font-semibold">{ses.name}</TableCell>
                    <TableCell>
                      {ses.is_current ? (
                        <Badge variant="success">Current Session</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {!ses.is_current && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setCurrentSession.mutate(ses.id)}
                        >
                          <Check className="h-3.5 w-3.5" /> Set Current
                        </Button>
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
