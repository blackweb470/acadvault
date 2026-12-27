import { describe, expect, it } from 'vitest';
import {
  calculateGpa,
  computeGrade,
  computeScoreFields,
  DEFAULT_GRADE_SCALE,
  validateScoreInput,
} from './grading';

describe('Grade Scale & Score Computation', () => {
  it('maps boundary scores to expected grades and grade points', () => {
    expect(computeGrade(100, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'A', grade_point: 5 });
    expect(computeGrade(70, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'A', grade_point: 5 });
    expect(computeGrade(69, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'B', grade_point: 4 });
    expect(computeGrade(60, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'B', grade_point: 4 });
    expect(computeGrade(59, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'C', grade_point: 3 });
    expect(computeGrade(50, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'C', grade_point: 3 });
    expect(computeGrade(49, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'D', grade_point: 2 });
    expect(computeGrade(45, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'D', grade_point: 2 });
    expect(computeGrade(44, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'E', grade_point: 1 });
    expect(computeGrade(40, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'E', grade_point: 1 });
    expect(computeGrade(39, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'F', grade_point: 0 });
    expect(computeGrade(0, DEFAULT_GRADE_SCALE)).toEqual({ grade: 'F', grade_point: 0 });
  });

  it('computes total, grade, and grade_point from CA and Exam', () => {
    expect(computeScoreFields(25, 50)).toEqual({ total: 75, grade: 'A', grade_point: 5 });
    expect(computeScoreFields(15, 35)).toEqual({ total: 50, grade: 'C', grade_point: 3 });
    expect(computeScoreFields(10, 20)).toEqual({ total: 30, grade: 'F', grade_point: 0 });
  });

  it('validates CA (0-30) and Exam (0-70) limits', () => {
    expect(validateScoreInput(30, 70).valid).toBe(true);
    expect(validateScoreInput(0, 0).valid).toBe(true);
    expect(validateScoreInput(31, 50).valid).toBe(false);
    expect(validateScoreInput(-1, 50).valid).toBe(false);
    expect(validateScoreInput(20, 71).valid).toBe(false);
    expect(validateScoreInput(20, -5).valid).toBe(false);
  });
});

describe('GPA & CGPA Calculation', () => {
  it('computes GPA 4.00 for courses of 3, 2, and 3 units with grades A, B, C', () => {
    const gpa = calculateGpa([
      { credit_units: 3, grade_point: 5 }, // A
      { credit_units: 2, grade_point: 4 }, // B
      { credit_units: 3, grade_point: 3 }, // C
    ]);
    expect(gpa).toBe(4.0);
  });

  it('returns 0 when no courses are provided', () => {
    expect(calculateGpa([])).toBe(0);
  });
});
