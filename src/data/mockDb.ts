import { calculateGpa, computeScoreFields, validateScoreInput } from '@/lib/grading';
import { generateId } from '@/lib/utils';
import type {
  AcademicSession,
  AuditLog,
  Course,
  CourseAssignment,
  EnrichedAssignment,
  EnrichedRegistration,
  GradeScale,
  Profile,
  Registration,
  Score,
  SemesterResultGroup,
} from '@/types/database';
import { createSeedState, DEFAULT_LEVELS, type MockDatabaseState } from './seed';

const STORAGE_KEY = 'acadvault_prototype_db_v1';

let memoryState: MockDatabaseState | null = null;

function hasLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function loadDb(): MockDatabaseState {
  if (memoryState) return memoryState;

  if (hasLocalStorage()) {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as MockDatabaseState;
        if (!Array.isArray(parsed.levels) || parsed.levels.length === 0) {
          parsed.levels = [...DEFAULT_LEVELS];
        }
        memoryState = parsed;
        return memoryState;
      } catch {
        // fall through to re-seed
      }
    }
  }

  memoryState = createSeedState();
  saveDb(memoryState);
  return memoryState;
}

export function saveDb(state: MockDatabaseState): void {
  memoryState = state;
  if (hasLocalStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export function resetDb(): MockDatabaseState {
  const fresh = createSeedState();
  saveDb(fresh);
  return fresh;
}

function appendAudit(
  db: MockDatabaseState,
  entry: Omit<AuditLog, 'id' | 'changed_at'>
): void {
  db.audit_log.unshift({
    ...entry,
    id: generateId('aud'),
    changed_at: new Date().toISOString(),
  });
}

// ============================================================================
// AUTH
// ============================================================================

export function authenticateUser(email: string, password: string): Profile {
  const db = loadDb();
  const normalized = email.trim().toLowerCase();
  const profile = db.profiles.find((p) => p.email.toLowerCase() === normalized);
  if (!profile) {
    throw new Error('Invalid email or password.');
  }
  const expected = db.passwords[normalized] ?? 'password123';
  if (password !== expected) {
    throw new Error('Invalid email or password.');
  }
  return profile;
}

export function getProfileById(id: string): Profile | null {
  const db = loadDb();
  return db.profiles.find((p) => p.id === id) ?? null;
}

// ============================================================================
// STUDENT QUERIES (RLS-equivalent: own profile, own registrations, published scores only)
// ============================================================================

export function getStudentRegistrations(
  actor: Profile,
  targetStudentId?: string
): EnrichedRegistration[] {
  const db = loadDb();
  const studentId = targetStudentId ?? actor.id;

  if (actor.role === 'student' && studentId !== actor.id) {
    throw new Error('Access denied: students can only view their own records.');
  }

  const regs = db.registrations.filter((r) => r.student_id === studentId);
  return regs.map((registration) => {
    const student = db.profiles.find((p) => p.id === registration.student_id)!;
    const course = db.courses.find((c) => c.id === registration.course_id)!;
    const session = db.academic_sessions.find((s) => s.id === registration.session_id)!;
    const rawScore = db.scores.find((sc) => sc.registration_id === registration.id) ?? null;

    // Students may ONLY see published scores
    const score =
      actor.role === 'student' ? (rawScore && rawScore.is_published ? rawScore : null) : rawScore;

    return { registration, student, course, session, score };
  });
}

export function getStudentResultsSummary(
  actor: Profile,
  targetStudentId?: string
): { groups: SemesterResultGroup[]; cgpa: number; totalUnits: number } {
  const studentId = targetStudentId ?? actor.id;
  if (actor.role === 'student' && studentId !== actor.id) {
    throw new Error('Access denied: students cannot read another student’s scores.');
  }

  const regs = getStudentRegistrations(actor, studentId);
  const published = regs.filter((r) => r.score && r.score.is_published);

  const groupMap = new Map<string, SemesterResultGroup>();
  for (const item of published) {
    const key = `${item.session.id}__${item.course.semester}`;
    let group = groupMap.get(key);
    if (!group) {
      group = {
        session: item.session,
        semester: item.course.semester,
        rows: [],
        totalUnits: 0,
        totalQualityPoints: 0,
        gpa: 0,
      };
      groupMap.set(key, group);
    }
    group.rows.push({ course: item.course, score: item.score! });
  }

  const groups = Array.from(groupMap.values()).sort((a, b) => {
    if (a.session.name !== b.session.name) return b.session.name.localeCompare(a.session.name);
    return a.semester - b.semester;
  });

  const allItems: Array<{ credit_units: number; grade_point: number }> = [];
  for (const g of groups) {
    g.rows.sort((a, b) => a.course.code.localeCompare(b.course.code));
    g.totalUnits = g.rows.reduce((sum, r) => sum + r.course.credit_units, 0);
    g.totalQualityPoints = g.rows.reduce(
      (sum, r) => sum + r.course.credit_units * r.score.grade_point,
      0
    );
    g.gpa = calculateGpa(
      g.rows.map((r) => ({
        credit_units: r.course.credit_units,
        grade_point: r.score.grade_point,
      }))
    );
    for (const r of g.rows) {
      allItems.push({
        credit_units: r.course.credit_units,
        grade_point: r.score.grade_point,
      });
    }
  }

  const totalUnits = allItems.reduce((sum, i) => sum + i.credit_units, 0);
  const cgpa = calculateGpa(allItems);

  return { groups, cgpa, totalUnits };
}

// ============================================================================
// LECTURER QUERIES & MUTATIONS (RLS-equivalent: assigned courses only, unlocked only)
// ============================================================================

export function getLecturerAssignedCourses(actor: Profile): EnrichedAssignment[] {
  if (actor.role !== 'lecturer') {
    throw new Error('Access denied: lecturer role required.');
  }
  const db = loadDb();
  const assignments = db.course_assignments.filter((a) => a.lecturer_id === actor.id);

  return assignments.map((assignment) => {
    const course = db.courses.find((c) => c.id === assignment.course_id)!;
    const session = db.academic_sessions.find((s) => s.id === assignment.session_id)!;
    const regs = db.registrations.filter(
      (r) => r.course_id === assignment.course_id && r.session_id === assignment.session_id
    );
    const regIds = new Set(regs.map((r) => r.id));
    const courseScores = db.scores.filter((sc) => regIds.has(sc.registration_id));

    return {
      assignment,
      course,
      lecturer: actor,
      session,
      enrolledCount: regs.length,
      scoredCount: courseScores.length,
      publishedCount: courseScores.filter((s) => s.is_published).length,
      lockedCount: courseScores.filter((s) => s.is_locked).length,
    };
  });
}

export function getLecturerCourseRoster(
  actor: Profile,
  courseId: string,
  sessionId: string
): {
  course: Course;
  session: AcademicSession;
  rows: EnrichedRegistration[];
  isLocked: boolean;
} {
  if (actor.role !== 'lecturer') {
    throw new Error('Access denied: lecturer role required.');
  }
  const db = loadDb();
  const assignment = db.course_assignments.find(
    (a) =>
      a.course_id === courseId && a.session_id === sessionId && a.lecturer_id === actor.id
  );
  if (!assignment) {
    throw new Error('Access denied: this course is not assigned to you.');
  }

  const course = db.courses.find((c) => c.id === courseId)!;
  const session = db.academic_sessions.find((s) => s.id === sessionId)!;
  const regs = db.registrations.filter(
    (r) => r.course_id === courseId && r.session_id === sessionId
  );

  const rows: EnrichedRegistration[] = regs
    .map((registration) => {
      const student = db.profiles.find((p) => p.id === registration.student_id)!;
      const score = db.scores.find((sc) => sc.registration_id === registration.id) ?? null;
      return { registration, student, course, session, score };
    })
    .sort((a, b) => (a.student.matric_no ?? '').localeCompare(b.student.matric_no ?? ''));

  const isLocked = rows.some((r) => r.score?.is_locked);

  return { course, session, rows, isLocked };
}

export function upsertScore(
  actor: Profile,
  registrationId: string,
  caScore: number,
  examScore: number
): Score {
  // Explicit trigger-equivalent check: admins cannot create or edit scores
  if (actor.role === 'admin') {
    throw new Error('Access denied: admins are not permitted to create or edit CA/Exam scores.');
  }
  if (actor.role !== 'lecturer') {
    throw new Error('Access denied: only assigned lecturers can edit scores.');
  }

  const validation = validateScoreInput(caScore, examScore);
  if (!validation.valid) {
    throw new Error(validation.caError ?? validation.examError ?? 'Invalid score input.');
  }

  const db = loadDb();
  const reg = db.registrations.find((r) => r.id === registrationId);
  if (!reg) {
    throw new Error('Registration not found.');
  }

  const assigned = db.course_assignments.find(
    (a) =>
      a.course_id === reg.course_id &&
      a.session_id === reg.session_id &&
      a.lecturer_id === actor.id
  );
  if (!assigned) {
    throw new Error('Access denied: you are not assigned to this course.');
  }

  const existingIndex = db.scores.findIndex((s) => s.registration_id === registrationId);
  const existing = existingIndex >= 0 ? db.scores[existingIndex] : null;

  if (existing?.is_locked) {
    throw new Error('This course result is locked and cannot be edited.');
  }

  // Also check if any score in the course+session is locked
  const courseRegIds = new Set(
    db.registrations
      .filter((r) => r.course_id === reg.course_id && r.session_id === reg.session_id)
      .map((r) => r.id)
  );
  const courseHasLock = db.scores.some((s) => courseRegIds.has(s.registration_id) && s.is_locked);
  if (courseHasLock) {
    throw new Error('This course is locked and no longer accepts score edits.');
  }

  const { total, grade, grade_point } = computeScoreFields(caScore, examScore, db.grade_scale);
  const now = new Date().toISOString();

  if (existing) {
    const oldSnapshot = { ...existing };
    const updated: Score = {
      ...existing,
      ca_score: caScore,
      exam_score: examScore,
      total,
      grade,
      grade_point,
      updated_by: actor.id,
      updated_at: now,
    };
    db.scores[existingIndex] = updated;
    appendAudit(db, {
      table_name: 'scores',
      record_id: updated.id,
      action: 'UPDATE',
      old_data: oldSnapshot as unknown as Record<string, unknown>,
      new_data: updated as unknown as Record<string, unknown>,
      changed_by: actor.id,
    });
    saveDb(db);
    return updated;
  } else {
    const created: Score = {
      id: generateId('scr'),
      registration_id: registrationId,
      ca_score: caScore,
      exam_score: examScore,
      total,
      grade,
      grade_point,
      is_published: false,
      is_locked: false,
      updated_by: actor.id,
      updated_at: now,
    };
    db.scores.push(created);
    appendAudit(db, {
      table_name: 'scores',
      record_id: created.id,
      action: 'INSERT',
      old_data: null,
      new_data: created as unknown as Record<string, unknown>,
      changed_by: actor.id,
    });
    saveDb(db);
    return created;
  }
}

// ============================================================================
// ADMIN QUERIES & MUTATIONS
// ============================================================================

function requireAdmin(actor: Profile): void {
  if (actor.role !== 'admin') {
    throw new Error('Access denied: administrator privileges required.');
  }
}

export function getAdminDashboardStats(actor: Profile) {
  requireAdmin(actor);
  const db = loadDb();
  return {
    studentsCount: db.profiles.filter((p) => p.role === 'student').length,
    lecturersCount: db.profiles.filter((p) => p.role === 'lecturer').length,
    coursesCount: db.courses.length,
    sessionsCount: db.academic_sessions.length,
    currentSession: db.academic_sessions.find((s) => s.is_current) ?? null,
    publishedScoresCount: db.scores.filter((s) => s.is_published).length,
    totalScoresCount: db.scores.length,
    auditCount: db.audit_log.length,
  };
}

export function getProfilesByRole(actor: Profile, role?: Profile['role']): Profile[] {
  requireAdmin(actor);
  const db = loadDb();
  const list = role ? db.profiles.filter((p) => p.role === role) : [...db.profiles];
  return list.sort((a, b) => a.full_name.localeCompare(b.full_name));
}

export function createProfile(
  actor: Profile,
  input: {
    full_name: string;
    email: string;
    role: 'student' | 'lecturer';
    matric_no?: string | null;
    staff_no?: string | null;
    level?: number | null;
    password?: string;
  }
): Profile {
  requireAdmin(actor);
  const db = loadDb();
  const email = input.email.trim().toLowerCase();

  if (db.profiles.some((p) => p.email.toLowerCase() === email)) {
    throw new Error(`An account with email "${email}" already exists.`);
  }
  if (
    input.matric_no &&
    db.profiles.some((p) => p.matric_no?.toLowerCase() === input.matric_no?.trim().toLowerCase())
  ) {
    throw new Error(`Matric number "${input.matric_no}" is already in use.`);
  }
  if (
    input.staff_no &&
    db.profiles.some((p) => p.staff_no?.toLowerCase() === input.staff_no?.trim().toLowerCase())
  ) {
    throw new Error(`Staff number "${input.staff_no}" is already in use.`);
  }

  const profile: Profile = {
    id: generateId(input.role === 'student' ? 'usr_stu' : 'usr_lec'),
    email,
    full_name: input.full_name.trim(),
    role: input.role,
    matric_no: input.role === 'student' ? (input.matric_no?.trim() ?? null) : null,
    staff_no: input.role === 'lecturer' ? (input.staff_no?.trim() ?? null) : null,
    level: input.role === 'student' ? (input.level ?? 100) : null,
    created_at: new Date().toISOString(),
  };

  db.profiles.push(profile);
  db.passwords[email] = input.password?.trim() || 'password123';
  saveDb(db);
  return profile;
}

export function updateProfile(
  actor: Profile,
  id: string,
  updates: Partial<Pick<Profile, 'full_name' | 'matric_no' | 'staff_no' | 'level' | 'role'>>
): Profile {
  requireAdmin(actor);
  const db = loadDb();
  const idx = db.profiles.findIndex((p) => p.id === id);
  if (idx < 0) throw new Error('Profile not found.');

  if (id === actor.id && updates.role && updates.role !== actor.role) {
    throw new Error('Administrators cannot change their own role.');
  }

  const updated: Profile = { ...db.profiles[idx], ...updates };
  db.profiles[idx] = updated;
  saveDb(db);
  return updated;
}

export function deleteProfile(actor: Profile, id: string): void {
  requireAdmin(actor);
  if (id === actor.id) {
    throw new Error('You cannot delete your own account.');
  }
  const db = loadDb();
  db.profiles = db.profiles.filter((p) => p.id !== id);
  db.registrations = db.registrations.filter((r) => r.student_id !== id);
  db.course_assignments = db.course_assignments.filter((a) => a.lecturer_id !== id);
  saveDb(db);
}

export function bulkImportStudents(
  actor: Profile,
  rows: Array<{ matric_no: string; full_name: string; email: string; level: number }>
): { imported: number; skipped: string[] } {
  requireAdmin(actor);
  let imported = 0;
  const skipped: string[] = [];

  for (const row of rows) {
    try {
      createProfile(actor, {
        role: 'student',
        full_name: row.full_name,
        email: row.email,
        matric_no: row.matric_no,
        level: row.level,
      });
      imported++;
    } catch (err) {
      skipped.push(`${row.matric_no} (${row.email}): ${(err as Error).message}`);
    }
  }

  return { imported, skipped };
}

// Courses
export function getAllCourses(): Course[] {
  const db = loadDb();
  return [...db.courses].sort((a, b) => a.code.localeCompare(b.code));
}

export function createCourse(actor: Profile, input: Omit<Course, 'id'>): Course {
  requireAdmin(actor);
  const db = loadDb();
  const code = input.code.trim().toUpperCase();
  if (db.courses.some((c) => c.code.toUpperCase() === code)) {
    throw new Error(`Course code "${code}" already exists.`);
  }
  const course: Course = { ...input, id: generateId('crs'), code };
  db.courses.push(course);
  saveDb(db);
  return course;
}

export function updateCourse(actor: Profile, id: string, updates: Partial<Omit<Course, 'id'>>): Course {
  requireAdmin(actor);
  const db = loadDb();
  const idx = db.courses.findIndex((c) => c.id === id);
  if (idx < 0) throw new Error('Course not found.');
  db.courses[idx] = { ...db.courses[idx], ...updates };
  saveDb(db);
  return db.courses[idx];
}

export function deleteCourse(actor: Profile, id: string): void {
  requireAdmin(actor);
  const db = loadDb();
  db.courses = db.courses.filter((c) => c.id !== id);
  db.course_assignments = db.course_assignments.filter((a) => a.course_id !== id);
  db.registrations = db.registrations.filter((r) => r.course_id !== id);
  saveDb(db);
}

// Academic Sessions
export function getAllSessions(): AcademicSession[] {
  const db = loadDb();
  return [...db.academic_sessions].sort((a, b) => b.name.localeCompare(a.name));
}

export function createSession(actor: Profile, name: string, is_current: boolean): AcademicSession {
  requireAdmin(actor);
  const db = loadDb();
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Session name is required.');
  if (db.academic_sessions.some((s) => s.name === trimmed)) {
    throw new Error(`Session "${trimmed}" already exists.`);
  }
  if (is_current) {
    db.academic_sessions = db.academic_sessions.map((s) => ({ ...s, is_current: false }));
  }
  const session: AcademicSession = { id: generateId('ses'), name: trimmed, is_current };
  db.academic_sessions.push(session);
  saveDb(db);
  return session;
}

export function setCurrentSession(actor: Profile, sessionId: string): void {
  requireAdmin(actor);
  const db = loadDb();
  db.academic_sessions = db.academic_sessions.map((s) => ({
    ...s,
    is_current: s.id === sessionId,
  }));
  saveDb(db);
}

// Course Assignments
export function getAllAssignments(actor: Profile): EnrichedAssignment[] {
  requireAdmin(actor);
  const db = loadDb();
  return db.course_assignments
    .map((assignment) => {
      const course = db.courses.find((c) => c.id === assignment.course_id);
      const lecturer = db.profiles.find((p) => p.id === assignment.lecturer_id);
      const session = db.academic_sessions.find((s) => s.id === assignment.session_id);
      if (!course || !lecturer || !session) return null;

      const regs = db.registrations.filter(
        (r) => r.course_id === assignment.course_id && r.session_id === assignment.session_id
      );
      const regIds = new Set(regs.map((r) => r.id));
      const courseScores = db.scores.filter((sc) => regIds.has(sc.registration_id));

      return {
        assignment,
        course,
        lecturer,
        session,
        enrolledCount: regs.length,
        scoredCount: courseScores.length,
        publishedCount: courseScores.filter((s) => s.is_published).length,
        lockedCount: courseScores.filter((s) => s.is_locked).length,
      };
    })
    .filter((x): x is EnrichedAssignment => x !== null)
    .sort((a, b) => a.course.code.localeCompare(b.course.code));
}

export function assignCourse(
  actor: Profile,
  courseId: string,
  lecturerId: string,
  sessionId: string
): CourseAssignment {
  requireAdmin(actor);
  const db = loadDb();
  const existingIdx = db.course_assignments.findIndex(
    (a) => a.course_id === courseId && a.session_id === sessionId
  );
  if (existingIdx >= 0) {
    db.course_assignments[existingIdx] = {
      ...db.course_assignments[existingIdx],
      lecturer_id: lecturerId,
    };
    saveDb(db);
    return db.course_assignments[existingIdx];
  }

  const assignment: CourseAssignment = {
    id: generateId('asg'),
    course_id: courseId,
    lecturer_id: lecturerId,
    session_id: sessionId,
  };
  db.course_assignments.push(assignment);
  saveDb(db);
  return assignment;
}

export function deleteAssignment(actor: Profile, assignmentId: string): void {
  requireAdmin(actor);
  const db = loadDb();
  db.course_assignments = db.course_assignments.filter((a) => a.id !== assignmentId);
  saveDb(db);
}

// Registrations
export function getAllRegistrations(actor: Profile): EnrichedRegistration[] {
  requireAdmin(actor);
  const db = loadDb();
  return db.registrations
    .map((registration) => {
      const student = db.profiles.find((p) => p.id === registration.student_id);
      const course = db.courses.find((c) => c.id === registration.course_id);
      const session = db.academic_sessions.find((s) => s.id === registration.session_id);
      if (!student || !course || !session) return null;
      const score = db.scores.find((s) => s.registration_id === registration.id) ?? null;
      return { registration, student, course, session, score };
    })
    .filter((x): x is EnrichedRegistration => x !== null);
}

export function registerStudentForCourse(
  actor: Profile,
  studentId: string,
  courseId: string,
  sessionId: string
): Registration {
  requireAdmin(actor);
  const db = loadDb();
  const exists = db.registrations.some(
    (r) => r.student_id === studentId && r.course_id === courseId && r.session_id === sessionId
  );
  if (exists) {
    throw new Error('Student is already registered for this course in the selected session.');
  }
  const reg: Registration = {
    id: generateId('reg'),
    student_id: studentId,
    course_id: courseId,
    session_id: sessionId,
  };
  db.registrations.push(reg);
  saveDb(db);
  return reg;
}

export function deleteRegistration(actor: Profile, registrationId: string): void {
  requireAdmin(actor);
  const db = loadDb();
  db.registrations = db.registrations.filter((r) => r.id !== registrationId);
  db.scores = db.scores.filter((s) => s.registration_id !== registrationId);
  saveDb(db);
}

// Results Control (Admin publish/lock dedicated function)
export function setCourseResultsStatus(
  actor: Profile,
  courseId: string,
  sessionId: string,
  changes: { is_published?: boolean; is_locked?: boolean }
): number {
  requireAdmin(actor);
  const db = loadDb();
  const regIds = new Set(
    db.registrations
      .filter((r) => r.course_id === courseId && r.session_id === sessionId)
      .map((r) => r.id)
  );

  let updatedCount = 0;
  const now = new Date().toISOString();

  db.scores = db.scores.map((score) => {
    if (!regIds.has(score.registration_id)) return score;
    const oldData = { is_published: score.is_published, is_locked: score.is_locked };
    const nextPublished = changes.is_published ?? score.is_published;
    const nextLocked = changes.is_locked ?? score.is_locked;
    if (nextPublished === score.is_published && nextLocked === score.is_locked) {
      return score;
    }
    updatedCount++;
    const updated: Score = {
      ...score,
      is_published: nextPublished,
      is_locked: nextLocked,
      updated_by: actor.id,
      updated_at: now,
    };
    appendAudit(db, {
      table_name: 'scores',
      record_id: score.id,
      action: 'UPDATE',
      old_data: oldData,
      new_data: { is_published: nextPublished, is_locked: nextLocked },
      changed_by: actor.id,
    });
    return updated;
  });

  saveDb(db);
  return updatedCount;
}

export function getCourseScoresReadOnly(
  actor: Profile,
  courseId: string,
  sessionId: string
): EnrichedRegistration[] {
  requireAdmin(actor);
  const db = loadDb();
  const course = db.courses.find((c) => c.id === courseId)!;
  const session = db.academic_sessions.find((s) => s.id === sessionId)!;
  return db.registrations
    .filter((r) => r.course_id === courseId && r.session_id === sessionId)
    .map((registration) => {
      const student = db.profiles.find((p) => p.id === registration.student_id)!;
      const score = db.scores.find((s) => s.registration_id === registration.id) ?? null;
      return { registration, student, course, session, score };
    })
    .sort((a, b) => (a.student.matric_no ?? '').localeCompare(b.student.matric_no ?? ''));
}

// Academic Levels (customizable: 100, 200, 300, 600, 700, etc.)
export function getLevels(): number[] {
  const db = loadDb();
  const list = Array.isArray(db.levels) && db.levels.length > 0 ? db.levels : DEFAULT_LEVELS;
  return [...list].sort((a, b) => a - b);
}

export function addLevel(actor: Profile, level: number): number[] {
  requireAdmin(actor);
  if (!Number.isInteger(level) || level < 100 || level > 9900) {
    throw new Error('Level must be a whole number between 100 and 9900 (e.g. 100, 600, 700).');
  }
  const db = loadDb();
  const current = getLevels();
  if (current.includes(level)) {
    throw new Error(`${level} Level already exists.`);
  }
  db.levels = [...current, level].sort((a, b) => a - b);
  saveDb(db);
  return db.levels;
}

export function deleteLevel(actor: Profile, level: number): number[] {
  requireAdmin(actor);
  const db = loadDb();
  const inUseByStudent = db.profiles.some((p) => p.role === 'student' && p.level === level);
  const inUseByCourse = db.courses.some((c) => c.level === level);
  if (inUseByStudent || inUseByCourse) {
    throw new Error(
      `Cannot remove ${level} Level because existing students or courses are assigned to it.`
    );
  }
  db.levels = getLevels().filter((l) => l !== level);
  saveDb(db);
  return db.levels;
}

// Grade Scale
export function getGradeScale(): GradeScale[] {
  const db = loadDb();
  return [...db.grade_scale].sort((a, b) => b.min_score - a.min_score);
}

export function updateGradeScale(actor: Profile, scale: GradeScale[]): GradeScale[] {
  requireAdmin(actor);
  const db = loadDb();
  db.grade_scale = scale.map((s) => ({ ...s }));
  // Recalculate existing unlocked scores? Keep stored scores accurate on next edit, or leave existing as-is.
  saveDb(db);
  return getGradeScale();
}

// Audit Log (append-only, read-only for admin)
export function getAuditLogs(actor: Profile): Array<AuditLog & { actorName: string; actorEmail: string }> {
  requireAdmin(actor);
  const db = loadDb();
  const profileMap = new Map(db.profiles.map((p) => [p.id, p]));
  return db.audit_log.map((entry) => {
    const user = profileMap.get(entry.changed_by);
    return {
      ...entry,
      actorName: user?.full_name ?? entry.changed_by,
      actorEmail: user?.email ?? '',
    };
  });
}
