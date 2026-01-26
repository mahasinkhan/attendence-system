import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { attendanceApi } from '@/api/attendance.api';
import { MonthlyAttendanceSummary } from '@/types';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Calendar, TrendingUp, Loader2 } from 'lucide-react';

const MonthlySummaryPage = () => {
  const navigate = useNavigate();
  const currentDate = new Date();
  
  const [summary, setSummary] = useState<MonthlyAttendanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  useEffect(() => {
    fetchMonthlySummary();
  }, [selectedMonth, selectedYear]);

  const fetchMonthlySummary = async () => {
    try {
      setIsLoading(true);
      const data = await attendanceApi.getMonthlySummary(selectedMonth, selectedYear);
      setSummary(data);
    } catch (error) {
      toast.error('Failed to load monthly summary');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - i);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/employee/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Monthly Summary
              </h1>
              <p className="text-sm text-gray-600">
                View your monthly attendance report
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Month/Year Selector */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Select Month & Year
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {months.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : summary ? (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  <span className="text-sm text-gray-600">Working Days</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {summary.totalWorkingDays}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                  <span className="text-sm text-gray-600">Present Days</span>
                </div>
                <p className="text-3xl font-bold text-green-600">
                  {summary.presentDays}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-red-600" />
                  <span className="text-sm text-gray-600">Absent Days</span>
                </div>
                <p className="text-3xl font-bold text-red-600">
                  {summary.absentDays}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                  <span className="text-sm text-gray-600">Attendance %</span>
                </div>
                <p className="text-3xl font-bold text-purple-600">
                  {summary.attendancePercentage}%
                </p>
              </div>
            </div>

            {/* Detailed Summary */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Detailed Summary for {months[selectedMonth - 1]} {selectedYear}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">Total Working Days</span>
                    <span className="font-semibold text-gray-900">
                      {summary.totalWorkingDays}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                    <span className="text-gray-700">Present Days</span>
                    <span className="font-semibold text-green-600">
                      {summary.presentDays}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg">
                    <span className="text-gray-700">Absent Days</span>
                    <span className="font-semibold text-red-600">
                      {summary.absentDays}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-yellow-50 rounded-lg">
                    <span className="text-gray-700">Half Days</span>
                    <span className="font-semibold text-yellow-600">
                      {summary.halfDays}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                    <span className="text-gray-700">Leave Days</span>
                    <span className="font-semibold text-blue-600">
                      {summary.leaveDays}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
                    <span className="text-gray-700">Total Hours</span>
                    <span className="font-semibold text-purple-600">
                      {summary.totalWorkingHours.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Attendance Percentage Bar */}
              <div className="mt-8">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Attendance Percentage
                  </span>
                  <span className="text-sm font-bold text-purple-600">
                    {summary.attendancePercentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-4 rounded-full transition-all duration-500"
                    style={{ width: `${summary.attendancePercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <p className="text-gray-500">No data available for the selected month</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default MonthlySummaryPage;