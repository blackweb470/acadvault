import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAdminAuditLogs, useAdminProfiles } from '@/hooks/useQueries';
import { formatDateTime } from '@/lib/utils';

export function AdminAuditLog() {
  const { data: logs = [], isLoading } = useAdminAuditLogs();
  const { data: allProfiles = [] } = useAdminProfiles();

  const [userFilter, setUserFilter] = useState('all');
  const [tableFilter, setTableFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const tables = Array.from(new Set(logs.map((l) => l.table_name)));

  const filtered = logs.filter((entry) => {
    if (userFilter !== 'all' && entry.changed_by !== userFilter) return false;
    if (tableFilter !== 'all' && entry.table_name !== tableFilter) return false;
    if (dateFilter && !entry.changed_at.startsWith(dateFilter)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Audit Log</h2>
        <p className="text-sm text-slate-600">
          Append-only record of all score insertions, updates, publications, and locks.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-blue-700" />
            Filter Audit Trail
          </CardTitle>
          <CardDescription>
            Audit log records are immutable and cannot be modified or deleted.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="audit-user">Changed By</Label>
              <Select
                id="audit-user"
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
              >
                <option value="all">All Users</option>
                {allProfiles
                  .filter((p) => p.role !== 'student')
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} ({p.role})
                    </option>
                  ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-table">Table</Label>
              <Select
                id="audit-table"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
              >
                <option value="all">All Tables</option>
                {tables.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-date">Date</Label>
              <Input
                id="audit-date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Log Entries ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading audit logs...</p>
          ) : filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No audit log entries match the selected filters.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Table / Action</TableHead>
                  <TableHead>Record ID</TableHead>
                  <TableHead>Changes (Old → New)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.slice(0, 60).map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap text-xs text-slate-600">
                      {formatDateTime(entry.changed_at)}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{entry.actorName}</div>
                      <div className="text-xs text-slate-500">{entry.actorEmail}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline">{entry.table_name}</Badge>
                        <Badge
                          variant={
                            entry.action === 'INSERT'
                              ? 'success'
                              : entry.action === 'DELETE'
                                ? 'destructive'
                                : 'warning'
                          }
                        >
                          {entry.action}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{entry.record_id}</TableCell>
                    <TableCell className="max-w-md">
                      <div className="space-y-1 font-mono text-[11px]">
                        {entry.old_data && (
                          <div className="truncate rounded bg-red-50 px-2 py-0.5 text-red-800">
                            Old: {JSON.stringify(entry.old_data)}
                          </div>
                        )}
                        {entry.new_data && (
                          <div className="truncate rounded bg-emerald-50 px-2 py-0.5 text-emerald-800">
                            New: {JSON.stringify(entry.new_data)}
                          </div>
                        )}
                      </div>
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
