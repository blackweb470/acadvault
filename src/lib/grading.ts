import type { GradeScale } from '@/types/database';

export const DEFAULT_GRADE_SCALE: GradeScale[] = [
  { id: 'gs_a', min_score: 70, max_score: 100, grade: 'A', grade_point: 5 },
  { id: 'gs_b', min_score: 60, max_score: 69, grade: 'B', grade_point: 4 },
  { id: 'gs_c', min_score: 50, max_score: 59, grade: 'C', grade_point: 3 },
  { id: 'gs_d', min_score: 45, max_score: 49, grade: 'D', grade_point: 2 },
  { id: 'gs_e', min_score: 40, max_score: 44, grade: 'E', grade_point: 1 },
  { id: 'gs_f', min_score: 0, max_score: 39, grade: 'F', grade_point: 0 },
];

export interface ScoreValidationResult {
  valid: boolean;
  caError?: string;
  examError?: string;
}

export function validateScoreInput(ca: number, exam: number): ScoreValidationResult {
  const result: ScoreValidationResult = { valid: true };

  if (Number.isNaN(ca) || ca < 0 || ca > 30) {
    result.valid = false;
    result.caError = 'CA score must be between 0 and 30.';
  }

  if (Number.isNaN(exam) || exam < 0 || exam > 70) {
    result.valid = false;
    result.examError = 'Exam score must be between 0 and 70.';
  }

  return result;
}

export function computeGrade(
  total: number,
  scale: GradeScale[] = DEFAULT_GRADE_SCALE
): { grade: string; grade_point: number } {
  const rounded = Math.round(total * 100) / 100;
  // Sort descending by min_score to match highest band first
  const sorted = [...scale].sort((a, b) => b.min_score - a.min_score);
  const match = sorted.find((band) => rounded >= band.min_score && rounded <= band.max_score);
  if (match) {
    return { grade: match.grade, grade_point: match.grade_point };
  }
  // Fallback for fractional scores between integer bands (e.g., 69.5 -> B or A based on floor)
  const floored = Math.floor(rounded);
  const floorMatch = sorted.find((band) => floored >= band.min_score && floored <= band.max_score);
  if (floorMatch) {
    return { grade: floorMatch.grade, grade_point: floorMatch.grade_point };
  }
  return { grade: 'F', grade_point: 0 };
}

export function computeScoreFields(
  ca_score: number,
  exam_score: number,
  scale: GradeScale[] = DEFAULT_GRADE_SCALE
): { total: number; grade: string; grade_point: number } {
  const total = Math.round((ca_score + exam_score) * 100) / 100;
  const { grade, grade_point } = computeGrade(total, scale);
  return { total, grade, grade_point };
}

export interface GpaCourseItem {
  credit_units: number;
  grade_point: number;
}

export function calculateGpa(items: GpaCourseItem[]): number {
  const totalUnits = items.reduce((sum, item) => sum + item.credit_units, 0);
  if (totalUnits === 0) return 0;
  const totalPoints = items.reduce(
    (sum, item) => sum + item.grade_point * item.credit_units,
    0
  );
  return Math.round((totalPoints / totalUnits) * 100) / 100;
}

export function getStandingLabel(cgpa: number): string {
  if (cgpa >= 4.5) return 'First Class';
  if (cgpa >= 3.5) return 'Second Class Upper';
  if (cgpa >= 2.4) return 'Second Class Lower';
  if (cgpa >= 1.5) return 'Third Class';
  if (cgpa >= 1.0) return 'Pass';
  return 'Probation';
}
