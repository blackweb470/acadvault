import { beforeEach, describe, expect, it } from 'vitest';
import {
  authenticateUser,
  getAuditLogs,
  getLecturerCourseRoster,
  getStudentRegistrations,
  getStudentResultsSummary,
  loadDb,
  resetDb,
  setCourseResultsStatus,
  updateProfile,
  upsertScore,
} from './mockDb';

describe('AcadVault Role Rules & Audit Logging (Prototype Store)', () => {
  beforeEach(() => {
    resetDb();
  });

  it('seeds 1 admin, 3 lecturers, 20 students, 8 courses, and 1 session', () => {
    const db = loadDb();
    expect(db.profiles.filter((p) => p.role === 'admin')).toHaveLength(1);
    expect(db.profiles.filter((p) => p.role === 'lecturer')).toHaveLength(3);
    expect(db.profiles.filter((p) => p.role === 'student')).toHaveLength(20);
    expect(db.courses).toHaveLength(8);
    expect(db.academic_sessions).toHaveLength(1);
  });

  it('prevents a student from reading another student’s scores or unpublished drafts', () => {
    const student1 = authenticateUser('student1@acadvault.edu', 'password123');
    const student2 = authenticateUser('student2@acadvault.edu', 'password123');

    expect(() => getStudentResultsSummary(student1, student2.id)).toThrow(/Access denied/i);
    expect(() => getStudentRegistrations(student1, student2.id)).toThrow(/Access denied/i);

    const ownRegs = getStudentRegistrations(student1);
    for (const reg of ownRegs) {
      if (reg.score) {
        expect(reg.score.is_published).toBe(true);
      }
    }
  });

  it('prevents a lecturer from editing an unassigned course or a locked course', () => {
    const lec1 = authenticateUser('chinedu.okafor@acadvault.edu', 'password123');
    const lec2 = authenticateUser('amina.yusuf@acadvault.edu', 'password123');
    const db = loadDb();

    // CSC 303 is assigned to lec2, not lec1
    expect(() => getLecturerCourseRoster(lec1, 'crs_csc303', 'ses_2026_2027')).toThrow(
      /not assigned/i
    );

    const csc303Reg = db.registrations.find((r) => r.course_id === 'crs_csc303')!;
    expect(() => upsertScore(lec1, csc303Reg.id, 20, 50)).toThrow(/not assigned/i);

    // CSC 303 is locked in seed data, so even lec2 cannot edit it
    expect(() => upsertScore(lec2, csc303Reg.id, 20, 50)).toThrow(/locked/i);
  });

  it('blocks an admin from creating or editing scores and from changing own role', () => {
    const admin = authenticateUser('admin@acadvault.edu', 'password123');
    const db = loadDb();
    const anyReg = db.registrations.find((r) => r.course_id === 'crs_csc304')!;

    expect(() => upsertScore(admin, anyReg.id, 25, 55)).toThrow(/admins are not permitted/i);
    expect(() => updateProfile(admin, admin.id, { role: 'lecturer' })).toThrow(
      /cannot change their own role/i
    );
  });

  it('records every score edit and publish/lock action in audit_log with the right user', () => {
    const admin = authenticateUser('admin@acadvault.edu', 'password123');
    const lec3 = authenticateUser('tunde.adeyemi@acadvault.edu', 'password123');
    const db = loadDb();

    // CSC 304 is assigned to lec3 and unlocked
    const reg = db.registrations.find((r) => r.course_id === 'crs_csc304')!;
    const created = upsertScore(lec3, reg.id, 24, 51);
    expect(created.total).toBe(75);
    expect(created.grade).toBe('A');
    expect(created.grade_point).toBe(5);

    const logsAfterInsert = getAuditLogs(admin);
    expect(logsAfterInsert[0].record_id).toBe(created.id);
    expect(logsAfterInsert[0].action).toBe('INSERT');
    expect(logsAfterInsert[0].changed_by).toBe(lec3.id);

    // Admin publishes CSC 304
    const updatedCount = setCourseResultsStatus(admin, 'crs_csc304', 'ses_2026_2027', {
      is_published: true,
    });
    expect(updatedCount).toBe(1);

    const logsAfterPublish = getAuditLogs(admin);
    expect(logsAfterPublish[0].record_id).toBe(created.id);
    expect(logsAfterPublish[0].action).toBe('UPDATE');
    expect(logsAfterPublish[0].changed_by).toBe(admin.id);
    expect(logsAfterPublish[0].new_data).toEqual({ is_published: true, is_locked: false });
  });
});
