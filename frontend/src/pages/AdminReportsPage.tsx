import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportApi } from '@/api/report.api';
import { toast } from 'react-hot-toast';
import {
  FileText,
  Download,
  Calendar,
  ArrowLeft,
  Loader2,
  FileSpreadsheet,
} from 'lucide-react';

const AdminReportsPage = () => {
  const navigate = useNavigate();
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const [attendanceMonth, setAttendanceMonth] = useState(currentMonth);
  const [attendanceYear, setAttendanceYear] = useState(currentYear);
  const [salaryMonth, setSalaryMonth] = useState(currentMonth);
  const [salaryYear, setSalaryYear] = useState(currentYear);
  const [isDownloadingAttendance, setIsDownloadingAttendance] = useState(false);
  const [isDownloadingSalary, setIsDownloadingSalary] = useState(false);

  const handleDownloadAttendance = async () => {
    try {
      setIsDownloadingAttendance(true);
      await reportApi.downloadAttendanceReport(attendanceMonth, attendanceYear);
      toast.success('Attendance report downloaded successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to download report');
    } finally {
      setIsDownloadingAttendance(false);
    }
  };

  const handleDownloadSalary = async () => {
    try {
      setIsDownloadingSalary(true);
      await reportApi.downloadSalaryReport(salaryMonth, salaryYear);
      toast.success('Salary report downloaded successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to download report');
    } finally {
      setIsDownloadingSalary(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Reports & Downloads
                </h1>
                <p className="text-sm text-gray-600">
                  Generate and download Excel reports
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance Report */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Attendance Report
                </h2>
                <p className="text-sm text-gray-600">
                  Monthly attendance summary
                </p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Month
                </label>
                <select
                  value={attendanceMonth}
                  onChange={(e) => setAttendanceMonth(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                  Select Year
                </label>
                <select
                  value={attendanceYear}
                  onChange={(e) => setAttendanceYear(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleDownloadAttendance}
              disabled={isDownloadingAttendance}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isDownloadingAttendance ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Download Attendance Report
                </>
              )}
            </button>

            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>Includes:</strong> Employee attendance summary, working hours,
                present/absent days, and attendance percentage.
              </p>
            </div>
          </div>

          {/* Salary Report */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FileSpreadsheet className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Salary Report
                </h2>
                <p className="text-sm text-gray-600">
                  Monthly salary breakdown
                </p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Month
                </label>
                <select
                  value={salaryMonth}
                  onChange={(e) => setSalaryMonth(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  Select Year
                </label>
                <select
                  value={salaryYear}
                  onChange={(e) => setSalaryYear(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleDownloadSalary}
              disabled={isDownloadingSalary}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isDownloadingSalary ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Download Salary Report
                </>
              )}
            </button>

            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Includes:</strong> Employee salary details, working days,
                basic salary, bonuses, deductions, and net salary.
              </p>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            📋 Report Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p className="font-medium text-gray-900 mb-1">File Format</p>
              <p>Excel (.xlsx)</p>
            </div>
            <div>
              <p className="font-medium text-gray-900 mb-1">Report Type</p>
              <p>Monthly summary reports</p>
            </div>
            <div>
              <p className="font-medium text-gray-900 mb-1">Data Included</p>
              <p>All active employees</p>
            </div>
            <div>
              <p className="font-medium text-gray-900 mb-1">Update Frequency</p>
              <p>Real-time data</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminReportsPage;