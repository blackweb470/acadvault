import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAdminMutations, useGradeScale } from '@/hooks/useQueries';
import type { GradeScale } from '@/types/database';

export function AdminGradeScale() {
  const { data: scale = [], isLoading } = useGradeScale();
  const { updateGradeScale } = useAdminMutations();

  const [rows, setRows] = useState<GradeScale[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setRows(scale);
  }, [scale]);

  const handleField = (id: string, field: keyof GradeScale, value: string) => {
    setSaved(false);
    setRows((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              [field]: field === 'grade' ? value.toUpperCase() : Number(value),
            }
          : row
      )
    );
  };

  const handleSave = async () => {
    await updateGradeScale.mutateAsync(rows);
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Grade Scale Configuration</h2>
          <p className="text-sm text-slate-600">
            Configure score bands, letter grades, and grade points used for automatic grading.
          </p>
        </div>
        <Button onClick={handleSave} disabled={updateGradeScale.isPending}>
          <Save className="h-4 w-4" /> Save Grade Scale
        </Button>
      </div>

      {saved && <Alert variant="success">Grade scale updated successfully.</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Departmental Grading Bands</CardTitle>
          <CardDescription>
            Standard 5.0 scale: 70–100 (A, 5), 60–69 (B, 4), 50–59 (C, 3), 45–49 (D, 2), 40–44
            (E, 1), 0–39 (F, 0).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading grade scale...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Grade</TableHead>
                  <TableHead>Min Score</TableHead>
                  <TableHead>Max Score</TableHead>
                  <TableHead>Grade Point</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((band) => (
                  <TableRow key={band.id}>
                    <TableCell className="w-28">
                      <Input
                        value={band.grade}
                        aria-label={`Grade letter for ${band.id}`}
                        onChange={(e) => handleField(band.id, 'grade', e.target.value)}
                      />
                    </TableCell>
                    <TableCell className="w-36">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={band.min_score}
                        aria-label={`Minimum score for ${band.grade}`}
                        onChange={(e) => handleField(band.id, 'min_score', e.target.value)}
                      />
                    </TableCell>
                    <TableCell className="w-36">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={band.max_score}
                        aria-label={`Maximum score for ${band.grade}`}
                        onChange={(e) => handleField(band.id, 'max_score', e.target.value)}
                      />
                    </TableCell>
                    <TableCell className="w-36">
                      <Input
                        type="number"
                        min={0}
                        max={5}
                        value={band.grade_point}
                        aria-label={`Grade point for ${band.grade}`}
                        onChange={(e) => handleField(band.id, 'grade_point', e.target.value)}
                      />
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
