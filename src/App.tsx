import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/AppShell';
import { getHomePathForRole, ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { LoginPage } from '@/pages/LoginPage';
import { StudentCourses } from '@/pages/student/StudentCourses';
import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { StudentResults } from '@/pages/student/StudentResults';
import { LecturerCourseScores } from '@/pages/lecturer/LecturerCourseScores';
import { LecturerDashboard } from '@/pages/lecturer/LecturerDashboard';
import { AdminAssignments } from '@/pages/admin/AdminAssignments';
import { AdminAuditLog } from '@/pages/admin/AdminAuditLog';
import { AdminCourses } from '@/pages/admin/AdminCourses';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminGradeScale } from '@/pages/admin/AdminGradeScale';
import { AdminLecturers } from '@/pages/admin/AdminLecturers';
import { AdminRegistrations } from '@/pages/admin/AdminRegistrations';
import { AdminResultsControl } from '@/pages/admin/AdminResultsControl';
import { AdminSessions } from '@/pages/admin/AdminSessions';
import { AdminStudents } from '@/pages/admin/AdminStudents';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: false,
    },
  },
});

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getHomePathForRole(user.role)} replace />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<RootRedirect />} />

            {/* Student routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route element={<AppShell />}>
                <Route path="/student" element={<StudentDashboard />} />
                <Route path="/student/courses" element={<StudentCourses />} />
                <Route path="/student/results" element={<StudentResults />} />
              </Route>
            </Route>

            {/* Lecturer routes */}
            <Route element={<ProtectedRoute allowedRoles={['lecturer']} />}>
              <Route element={<AppShell />}>
                <Route path="/lecturer" element={<LecturerDashboard />} />
                <Route
                  path="/lecturer/course/:courseId/:sessionId"
                  element={<LecturerCourseScores />}
                />
              </Route>
            </Route>

            {/* Admin routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<AppShell />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/students" element={<AdminStudents />} />
                <Route path="/admin/lecturers" element={<AdminLecturers />} />
                <Route path="/admin/courses" element={<AdminCourses />} />
                <Route path="/admin/sessions" element={<AdminSessions />} />
                <Route path="/admin/assignments" element={<AdminAssignments />} />
                <Route path="/admin/registrations" element={<AdminRegistrations />} />
                <Route path="/admin/results" element={<AdminResultsControl />} />
                <Route path="/admin/audit-log" element={<AdminAuditLog />} />
                <Route path="/admin/grade-scale" element={<AdminGradeScale />} />
              </Route>
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
