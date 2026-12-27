import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as db from '@/data/mockDb';
import type { Course, GradeScale, Profile } from '@/types/database';
import { useAuth } from './useAuth';

export function useStudentRegistrations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['student-registrations', user?.id],
    queryFn: () => db.getStudentRegistrations(user!),
    enabled: Boolean(user && user.role === 'student'),
  });
}

export function useStudentResults() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['student-results', user?.id],
    queryFn: () => db.getStudentResultsSummary(user!),
    enabled: Boolean(user && user.role === 'student'),
  });
}

export function useLecturerCourses() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['lecturer-courses', user?.id],
    queryFn: () => db.getLecturerAssignedCourses(user!),
    enabled: Boolean(user && user.role === 'lecturer'),
  });
}

export function useLecturerRoster(courseId: string | undefined, sessionId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['lecturer-roster', user?.id, courseId, sessionId],
    queryFn: () => db.getLecturerCourseRoster(user!, courseId!, sessionId!),
    enabled: Boolean(user && user.role === 'lecturer' && courseId && sessionId),
  });
}

export function useUpsertScoreMutation() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      registrationId: string;
      caScore: number;
      examScore: number;
    }) => db.upsertScore(user!, input.registrationId, input.caScore, input.examScore),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lecturer-roster'] });
      qc.invalidateQueries({ queryKey: ['lecturer-courses'] });
      qc.invalidateQueries({ queryKey: ['admin-audit'] });
    },
  });
}

export function useAdminStats() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => db.getAdminDashboardStats(user!),
    enabled: Boolean(user && user.role === 'admin'),
  });
}

export function useAdminProfiles(role?: Profile['role']) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin-profiles', role ?? 'all'],
    queryFn: () => db.getProfilesByRole(user!, role),
    enabled: Boolean(user && user.role === 'admin'),
  });
}

export function useCourses() {
  return useQuery({
    queryKey: ['courses'],
    queryFn: () => db.getAllCourses(),
  });
}

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: () => db.getAllSessions(),
  });
}

export function useAdminAssignments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin-assignments'],
    queryFn: () => db.getAllAssignments(user!),
    enabled: Boolean(user && user.role === 'admin'),
  });
}

export function useAdminRegistrations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin-registrations'],
    queryFn: () => db.getAllRegistrations(user!),
    enabled: Boolean(user && user.role === 'admin'),
  });
}

export function useGradeScale() {
  return useQuery({
    queryKey: ['grade-scale'],
    queryFn: () => db.getGradeScale(),
  });
}

export function useLevels() {
  return useQuery({
    queryKey: ['levels'],
    queryFn: () => db.getLevels(),
  });
}

export function useAdminAuditLogs() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin-audit'],
    queryFn: () => db.getAuditLogs(user!),
    enabled: Boolean(user && user.role === 'admin'),
  });
}

export function useAdminCourseScores(courseId?: string, sessionId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin-course-scores', courseId, sessionId],
    queryFn: () => db.getCourseScoresReadOnly(user!, courseId!, sessionId!),
    enabled: Boolean(user && user.role === 'admin' && courseId && sessionId),
  });
}

export function useAdminMutations() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const invalidateAll = () => {
    qc.invalidateQueries();
  };

  return {
    createProfile: useMutation({
      mutationFn: async (input: Parameters<typeof db.createProfile>[1]) =>
        db.createProfile(user!, input),
      onSuccess: invalidateAll,
    }),
    updateProfile: useMutation({
      mutationFn: async (input: {
        id: string;
        updates: Parameters<typeof db.updateProfile>[2];
      }) => db.updateProfile(user!, input.id, input.updates),
      onSuccess: invalidateAll,
    }),
    deleteProfile: useMutation({
      mutationFn: async (id: string) => db.deleteProfile(user!, id),
      onSuccess: invalidateAll,
    }),
    bulkImportStudents: useMutation({
      mutationFn: async (rows: Parameters<typeof db.bulkImportStudents>[1]) =>
        db.bulkImportStudents(user!, rows),
      onSuccess: invalidateAll,
    }),
    createCourse: useMutation({
      mutationFn: async (input: Omit<Course, 'id'>) => db.createCourse(user!, input),
      onSuccess: invalidateAll,
    }),
    updateCourse: useMutation({
      mutationFn: async (input: { id: string; updates: Partial<Omit<Course, 'id'>> }) =>
        db.updateCourse(user!, input.id, input.updates),
      onSuccess: invalidateAll,
    }),
    deleteCourse: useMutation({
      mutationFn: async (id: string) => db.deleteCourse(user!, id),
      onSuccess: invalidateAll,
    }),
    createSession: useMutation({
      mutationFn: async (input: { name: string; is_current: boolean }) =>
        db.createSession(user!, input.name, input.is_current),
      onSuccess: invalidateAll,
    }),
    setCurrentSession: useMutation({
      mutationFn: async (sessionId: string) => db.setCurrentSession(user!, sessionId),
      onSuccess: invalidateAll,
    }),
    assignCourse: useMutation({
      mutationFn: async (input: { courseId: string; lecturerId: string; sessionId: string }) =>
        db.assignCourse(user!, input.courseId, input.lecturerId, input.sessionId),
      onSuccess: invalidateAll,
    }),
    deleteAssignment: useMutation({
      mutationFn: async (id: string) => db.deleteAssignment(user!, id),
      onSuccess: invalidateAll,
    }),
    registerStudent: useMutation({
      mutationFn: async (input: { studentId: string; courseId: string; sessionId: string }) =>
        db.registerStudentForCourse(user!, input.studentId, input.courseId, input.sessionId),
      onSuccess: invalidateAll,
    }),
    deleteRegistration: useMutation({
      mutationFn: async (id: string) => db.deleteRegistration(user!, id),
      onSuccess: invalidateAll,
    }),
    setResultsStatus: useMutation({
      mutationFn: async (input: {
        courseId: string;
        sessionId: string;
        changes: { is_published?: boolean; is_locked?: boolean };
      }) => db.setCourseResultsStatus(user!, input.courseId, input.sessionId, input.changes),
      onSuccess: invalidateAll,
    }),
    updateGradeScale: useMutation({
      mutationFn: async (scale: GradeScale[]) => db.updateGradeScale(user!, scale),
      onSuccess: invalidateAll,
    }),
    addLevel: useMutation({
      mutationFn: async (level: number) => db.addLevel(user!, level),
      onSuccess: invalidateAll,
    }),
    deleteLevel: useMutation({
      mutationFn: async (level: number) => db.deleteLevel(user!, level),
      onSuccess: invalidateAll,
    }),
  };
}
