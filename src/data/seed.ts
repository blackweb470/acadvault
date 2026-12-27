import { computeScoreFields, DEFAULT_GRADE_SCALE } from '@/lib/grading';
import type {
  AcademicSession,
  AuditLog,
  Course,
  CourseAssignment,
  GradeScale,
  Profile,
  Registration,
  Score,
} from '@/types/database';

export interface MockDatabaseState {
  profiles: Profile[];
  passwords: Record<string, string>; // email -> password (prototype only)
  academic_sessions: AcademicSession[];
  levels: number[];
  courses: Course[];
  course_assignments: CourseAssignment[];
  registrations: Registration[];
  grade_scale: GradeScale[];
  scores: Score[];
  audit_log: AuditLog[];
}

export const DEFAULT_LEVELS = [100, 200, 300, 400, 500, 600];

const STUDENT_NAMES = [
  'Adebayo Samuel',
  'Chiamaka Nwosu',
  'Ibrahim Musa',
  'Zainab Abdullahi',
  'Oluwaseun Balogun',
  'Ngozi Eze',
  'Tobi Ogunleye',
  'Fatima Sani',
  'Emeka Okafor',
  'Halima Garba',
  'Damilola Adesina',
  'Kelechi Uche',
  'Sadiq Danjuma',
  'Blessing Okon',
  'Yusuf Lawal',
  'Chioma Obi',
  'Ayomide Fashola',
  'Maryam Bello',
  'Victor Akpan',
  'Rukayat Olatunji',
];

export function createSeedState(): MockDatabaseState {
  const createdAt = '2026-09-01T09:00:00.000Z';

  const admin: Profile = {
    id: 'usr_admin_1',
    email: 'admin@acadvault.edu',
    full_name: 'Dr. Fatima Bello',
    role: 'admin',
    matric_no: null,
    staff_no: 'STF/CSC/000',
    level: null,
    created_at: createdAt,
  };

  const lecturers: Profile[] = [
    {
      id: 'usr_lec_1',
      email: 'chinedu.okafor@acadvault.edu',
      full_name: 'Dr. Chinedu Okafor',
      role: 'lecturer',
      matric_no: null,
      staff_no: 'STF/CSC/001',
      level: null,
      created_at: createdAt,
    },
    {
      id: 'usr_lec_2',
      email: 'amina.yusuf@acadvault.edu',
      full_name: 'Prof. Amina Yusuf',
      role: 'lecturer',
      matric_no: null,
      staff_no: 'STF/CSC/002',
      level: null,
      created_at: createdAt,
    },
    {
      id: 'usr_lec_3',
      email: 'tunde.adeyemi@acadvault.edu',
      full_name: 'Mr. Tunde Adeyemi',
      role: 'lecturer',
      matric_no: null,
      staff_no: 'STF/CSC/003',
      level: null,
      created_at: createdAt,
    },
  ];

  const students: Profile[] = STUDENT_NAMES.map((full_name, idx) => {
    const num = idx + 1;
    const padded = String(num).padStart(3, '0');
    const level = num <= 10 ? 300 : 400;
    return {
      id: `usr_stu_${num}`,
      email: `student${num}@acadvault.edu`,
      full_name,
      role: 'student',
      matric_no: `CSC/2023/${padded}`,
      staff_no: null,
      level,
      created_at: createdAt,
    };
  });

  const profiles: Profile[] = [admin, ...lecturers, ...students];

  const passwords: Record<string, string> = {};
  for (const p of profiles) {
    passwords[p.email.toLowerCase()] = 'password123';
  }

  const academic_sessions: AcademicSession[] = [
    {
      id: 'ses_2026_2027',
      name: '2026/2027',
      is_current: true,
    },
  ];

  const courses: Course[] = [
    {
      id: 'crs_csc301',
      code: 'CSC 301',
      title: 'Data Structures & Algorithms',
      credit_units: 3,
      level: 300,
      semester: 1,
    },
    {
      id: 'crs_csc303',
      code: 'CSC 303',
      title: 'Operating Systems',
      credit_units: 3,
      level: 300,
      semester: 1,
    },
    {
      id: 'crs_csc305',
      code: 'CSC 305',
      title: 'Database Management Systems',
      credit_units: 3,
      level: 300,
      semester: 1,
    },
    {
      id: 'crs_csc401',
      code: 'CSC 401',
      title: 'Software Engineering',
      credit_units: 2,
      level: 400,
      semester: 1,
    },
    {
      id: 'crs_csc302',
      code: 'CSC 302',
      title: 'Computer Networks',
      credit_units: 3,
      level: 300,
      semester: 2,
    },
    {
      id: 'crs_csc304',
      code: 'CSC 304',
      title: 'Web Application Engineering',
      credit_units: 2,
      level: 300,
      semester: 2,
    },
    {
      id: 'crs_csc402',
      code: 'CSC 402',
      title: 'Information Security',
      credit_units: 3,
      level: 400,
      semester: 2,
    },
    {
      id: 'crs_csc404',
      code: 'CSC 404',
      title: 'Artificial Intelligence',
      credit_units: 3,
      level: 400,
      semester: 2,
    },
  ];

  const sessionId = 'ses_2026_2027';

  const course_assignments: CourseAssignment[] = [
    { id: 'asg_1', course_id: 'crs_csc301', lecturer_id: 'usr_lec_1', session_id: sessionId },
    { id: 'asg_2', course_id: 'crs_csc305', lecturer_id: 'usr_lec_1', session_id: sessionId },
    { id: 'asg_3', course_id: 'crs_csc402', lecturer_id: 'usr_lec_1', session_id: sessionId },
    { id: 'asg_4', course_id: 'crs_csc303', lecturer_id: 'usr_lec_2', session_id: sessionId },
    { id: 'asg_5', course_id: 'crs_csc302', lecturer_id: 'usr_lec_2', session_id: sessionId },
    { id: 'asg_6', course_id: 'crs_csc404', lecturer_id: 'usr_lec_2', session_id: sessionId },
    { id: 'asg_7', course_id: 'crs_csc401', lecturer_id: 'usr_lec_3', session_id: sessionId },
    { id: 'asg_8', course_id: 'crs_csc304', lecturer_id: 'usr_lec_3', session_id: sessionId },
  ];

  const registrations: Registration[] = [];
  let regCounter = 1;

  for (const stu of students) {
    const targetCourses =
      stu.level === 300
        ? ['crs_csc301', 'crs_csc303', 'crs_csc305', 'crs_csc302', 'crs_csc304']
        : ['crs_csc401', 'crs_csc305', 'crs_csc402', 'crs_csc404'];

    for (const courseId of targetCourses) {
      registrations.push({
        id: `reg_${regCounter++}`,
        student_id: stu.id,
        course_id: courseId,
        session_id: sessionId,
      });
    }
  }

  const grade_scale: GradeScale[] = DEFAULT_GRADE_SCALE.map((g) => ({ ...g }));

  const scores: Score[] = [];
  const audit_log: AuditLog[] = [];
  let scoreCounter = 1;
  let auditCounter = 1;

  // Deterministic realistic scores
  const assignmentByCourse = new Map(course_assignments.map((a) => [a.course_id, a.lecturer_id]));

  for (const reg of registrations) {
    const stuIndex = Number(reg.student_id.replace('usr_stu_', '')) || 1;
    const course = courses.find((c) => c.id === reg.course_id)!;
    const lecturerId = assignmentByCourse.get(reg.course_id) ?? 'usr_lec_1';

    // Semester 1 courses are fully scored & published; CSC 301/303/305 are locked, CSC 401 unlocked
    // Semester 2 courses: CSC 302 & CSC 402 have draft unpublished scores for first half of students;
    // CSC 304 & CSC 404 are awaiting score entry.
    const shouldSeedScore =
      course.semester === 1 ||
      ((course.id === 'crs_csc302' || course.id === 'crs_csc402') && stuIndex % 2 === 1);

    if (!shouldSeedScore) continue;

    // Deterministic CA (12..29) and Exam (25..66)
    const seedVal = (stuIndex * 17 + course.code.charCodeAt(4) * 7 + course.semester * 13) % 100;
    const ca_score = Math.min(30, Math.max(12, 14 + (seedVal % 16)));
    const exam_score = Math.min(70, Math.max(24, 28 + ((seedVal * 3) % 39)));
    const { total, grade, grade_point } = computeScoreFields(ca_score, exam_score, grade_scale);

    const is_published = course.semester === 1;
    const is_locked =
      course.id === 'crs_csc301' || course.id === 'crs_csc303' || course.id === 'crs_csc305';

    const scoreId = `scr_${scoreCounter++}`;
    const updatedAt = is_published ? '2026-11-18T14:30:00.000Z' : '2026-12-20T10:15:00.000Z';

    const scoreObj: Score = {
      id: scoreId,
      registration_id: reg.id,
      ca_score,
      exam_score,
      total,
      grade,
      grade_point,
      is_published,
      is_locked,
      updated_by: lecturerId,
      updated_at: updatedAt,
    };

    scores.push(scoreObj);

    // Add a representative sample of audit entries so the audit log is rich without bloating
    if (stuIndex <= 5) {
      audit_log.push({
        id: `aud_${auditCounter++}`,
        table_name: 'scores',
        record_id: scoreId,
        action: 'INSERT',
        old_data: null,
        new_data: {
          registration_id: reg.id,
          ca_score,
          exam_score,
          total,
          grade,
          grade_point,
          is_published: false,
          is_locked: false,
        },
        changed_by: lecturerId,
        changed_at: '2026-11-15T11:00:00.000Z',
      });

      if (is_published) {
        audit_log.push({
          id: `aud_${auditCounter++}`,
          table_name: 'scores',
          record_id: scoreId,
          action: 'UPDATE',
          old_data: { is_published: false, is_locked: false },
          new_data: { is_published, is_locked },
          changed_by: admin.id,
          changed_at: updatedAt,
        });
      }
    }
  }

  return {
    profiles,
    passwords,
    academic_sessions,
    levels: [...DEFAULT_LEVELS],
    courses,
    course_assignments,
    registrations,
    grade_scale,
    scores,
    audit_log,
  };
}
