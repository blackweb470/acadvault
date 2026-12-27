export type UserRole = 'student' | 'lecturer' | 'admin';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  matric_no: string | null;
  staff_no: string | null;
  level: number | null;
  created_at: string;
}

export interface AcademicSession {
  id: string;
  name: string; // e.g. '2026/2027'
  is_current: boolean;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  credit_units: number;
  level: number;
  semester: 1 | 2;
}

export interface CourseAssignment {
  id: string;
  course_id: string;
  lecturer_id: string;
  session_id: string;
}

export interface Registration {
  id: string;
  student_id: string;
  course_id: string;
  session_id: string;
}

export interface GradeScale {
  id: string;
  min_score: number;
  max_score: number;
  grade: string;
  grade_point: number;
}

export interface Score {
  id: string;
  registration_id: string;
  ca_score: number;
  exam_score: number;
  total: number;
  grade: string;
  grade_point: number;
  is_published: boolean;
  is_locked: boolean;
  updated_by: string;
  updated_at: string;
}

export type AuditAction = 'INSERT' | 'UPDATE' | 'DELETE';

export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: AuditAction;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  changed_by: string;
  changed_at: string;
}

/** Joined view types used across screens */
export interface EnrichedRegistration {
  registration: Registration;
  student: Profile;
  course: Course;
  session: AcademicSession;
  score: Score | null;
}

export interface EnrichedAssignment {
  assignment: CourseAssignment;
  course: Course;
  lecturer: Profile;
  session: AcademicSession;
  enrolledCount: number;
  scoredCount: number;
  publishedCount: number;
  lockedCount: number;
}

export interface SemesterResultGroup {
  session: AcademicSession;
  semester: 1 | 2;
  rows: Array<{
    course: Course;
    score: Score;
  }>;
  totalUnits: number;
  totalQualityPoints: number;
  gpa: number;
}
