import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { attendanceApi } from '@/api/attendance.api';
import { AttendanceRecord } from '@/types';
import { toast } from 'react-hot-toast';
import {
  LogOut,
  User,
  Calendar,
  Clock,
  TrendingUp,
  LogIn,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';

const EmployeeDashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const fetchTodayAttendance = async () => {
    try {
      setIsLoading(true);
      const data = await attendanceApi.getTodayAttendance();
      setTodayAttendance(data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkLogin = () => {
    navigate('/verification', {
      state: { employeeId: user?.employeeId, action: 'login' },
    });
  };

  const handleMarkLogout = () => {
    navigate('/verification', {
      state: { employeeId: user?.employeeId, action: 'logout' },
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '--:--';
    return format(new Date(dateString), 'hh:mm a');
  };

  const hasLoggedIn = todayAttendance?.loginTime;
  const hasLoggedOut = todayAttendance?.logoutTime;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {user?.fullName}
                </h1>
                <p className="text-sm text-gray-600">
                  ID: {user?.employeeId} • {user?.department || 'Employee'}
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
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Today's Attendance Card */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">
                      Today's Attendance
                    </h2>
                    <p className="text-gray-600">
                      {format(new Date(), 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>
                  <Calendar className="w-8 h-8 text-blue-600" />
                </div>

                {/* Attendance Status */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div className="bg-green-50 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                        <LogIn className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        Login Time
                      </span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      {formatTime(todayAttendance?.loginTime)}
                    </p>
                  </div>

                  <div className="bg-red-50 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                        <LogOut className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        Logout Time
                      </span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      {formatTime(todayAttendance?.logoutTime)}
                    </p>
                  </div>
                </div>

                {/* Working Hours */}
                <div className="bg-blue-50 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className="w-6 h-6 text-blue-600" />
                      <span className="font-medium text-gray-700">
                        Working Hours Today
                      </span>
                    </div>
                    <span className="text-2xl font-bold text-blue-600">
                      {todayAttendance?.workingHours.toFixed(2) || '0.00'} hrs
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                  {!hasLoggedIn ? (
                    <button
                      onClick={handleMarkLogin}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-lg"
                    >
                      <LogIn className="w-5 h-5" />
                      <span className="font-semibold">Mark Login</span>
                    </button>
                  ) : !hasLoggedOut ? (
                    <button
                      onClick={handleMarkLogout}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition shadow-lg"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="font-semibold">Mark Logout</span>
                    </button>
                  ) : (
                    <div className="flex-1 bg-gray-100 rounded-xl p-4 text-center">
                      <p className="text-gray-600 font-medium">
                        ✓ Attendance marked for today
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                  <h3 className="font-semibold text-gray-900">Quick Stats</h3>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b">
                    <span className="text-sm text-gray-600">Status</span>
                    <span className={`font-semibold ${
                      todayAttendance?.status === 'PRESENT' 
                        ? 'text-green-600' 
                        : 'text-gray-400'
                    }`}>
                      {todayAttendance?.status || 'Not Marked'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pb-3 border-b">
                    <span className="text-sm text-gray-600">Face Verified</span>
                    <span className={`font-semibold ${
                      todayAttendance?.faceVerificationStatus 
                        ? 'text-green-600' 
                        : 'text-gray-400'
                    }`}>
                      {todayAttendance?.faceVerificationStatus ? '✓ Yes' : '✗ No'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Location Verified</span>
                    <span className={`font-semibold ${
                      todayAttendance?.locationVerificationStatus 
                        ? 'text-green-600' 
                        : 'text-gray-400'
                    }`}>
                      {todayAttendance?.locationVerificationStatus ? '✓ Yes' : '✗ No'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Links</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => navigate('/employee/attendance-history')}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 transition text-gray-700"
                  >
                    View Attendance History
                  </button>
                  <button
                    onClick={() => navigate('/employee/monthly-summary')}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 transition text-gray-700"
                  >
                    Monthly Report
                  </button>
                  <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 transition text-gray-700">
                    Salary Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default EmployeeDashboardPage;