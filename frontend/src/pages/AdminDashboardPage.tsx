import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { adminApi } from '@/api/admin.api';
import { DashboardStats } from '@/types';
import { toast } from 'react-hot-toast';
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  LogOut,
  Calendar,
  Download,
  Settings,
  FileText,
  Loader2,
} from 'lucide-react';

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setIsLoading(true);
      const data = await adminApi.getDashboardStats();
      setStats(data);
    } catch (error) {
      toast.error('Failed to load dashboard stats');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/admin/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  Welcome back, {user?.fullName}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Employees */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-2xl">👥</span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">
                  Total Employees
                </h3>
                <p className="text-3xl font-bold text-gray-900">
                  {stats?.totalEmployees || 0}
                </p>
              </div>

              {/* Present Today */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-2xl">✅</span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">
                  Present Today
                </h3>
                <p className="text-3xl font-bold text-green-600">
                  {stats?.presentToday || 0}
                </p>
              </div>

              {/* Absent Today */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <UserX className="w-6 h-6 text-red-600" />
                  </div>
                  <span className="text-2xl">❌</span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">
                  Absent Today
                </h3>
                <p className="text-3xl font-bold text-red-600">
                  {stats?.absentToday || 0}
                </p>
              </div>

              {/* Attendance Rate */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">
                  Attendance Rate
                </h3>
                <p className="text-3xl font-bold text-purple-600">
                  {stats?.attendancePercentage || 0}%
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Management Section */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Management
                </h2>
                <div className="space-y-3">
                  <button
                    onClick={() => navigate('/admin/employees')}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                  >
                    <Users className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-900">
                      Manage Employees
                    </span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/admin/attendance')}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg transition"
                  >
                    <Calendar className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-gray-900">
                      View Attendance
                    </span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/admin/reports')}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition"
                  >
                    <FileText className="w-5 h-5 text-purple-600" />
                    <span className="font-medium text-gray-900">
                      Generate Reports
                    </span>
                  </button>
                </div>
              </div>

              {/* Today's Overview */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Today's Overview
                </h2>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">Total Employees</span>
                    <span className="font-bold text-gray-900">
                      {stats?.totalEmployees || 0}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <span className="text-gray-600">Present</span>
                    <span className="font-bold text-green-600">
                      {stats?.presentToday || 0}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                    <span className="text-gray-600">Absent</span>
                    <span className="font-bold text-red-600">
                      {stats?.absentToday || 0}
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        Last updated
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        Just now
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboardPage;