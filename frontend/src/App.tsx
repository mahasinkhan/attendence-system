import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

// Pages
import LoginPage from '@/pages/LoginPage';
import AdminLoginPage from '@/pages/AdminLoginPage';
import VerificationPage from '@/pages/VerificationPage';
import EmployeeDashboardPage from '@/pages/EmployeeDashboardPage';
import AttendanceHistoryPage from '@/pages/AttendanceHistoryPage';
import MonthlySummaryPage from '@/pages/MonthlySummaryPage';
import AdminDashboardPage from '@/pages/AdminDashboardPage';
import AdminEmployeesPage from '@/pages/AdminEmployeesPage';
import AdminReportsPage from '@/pages/AdminReportsPage';
import EmployeeFormPage from '@/pages/EmployeeFormPage';
const UnauthorizedPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
      <p className="text-gray-600 mb-4">You don't have permission to access this page</p>
      <a href="/login" className="text-blue-600 hover:text-blue-800">
        Go to Login
      </a>
    </div>
  </div>
);

const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-gray-600 mb-4">Page not found</p>
      <a href="/login" className="text-blue-600 hover:text-blue-800">
        Go to Login
      </a>
    </div>
  </div>
);

function App() {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/verification" element={<VerificationPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Employee Routes */}
        <Route element={<ProtectedRoute allowedRoles={['EMPLOYEE']} />}>
          <Route path="/employee/dashboard" element={<EmployeeDashboardPage />} />
          <Route path="/employee/attendance-history" element={<AttendanceHistoryPage />} />
          <Route path="/employee/monthly-summary" element={<MonthlySummaryPage />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/employees" element={<AdminEmployeesPage />} />
          <Route path="/admin/employees/new" element={<EmployeeFormPage />} />
          <Route path="/admin/employees/edit/:id" element={<EmployeeFormPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;