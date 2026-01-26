import axios from './axios';
import { ApiResponse, AttendanceRecord, MonthlyAttendanceSummary, Location } from '@/types';

export const attendanceApi = {
  // Mark Login
  markLogin: async (
    employeeId: string,
    faceImage: string,
    location: Location
  ): Promise<AttendanceRecord> => {
    const response = await axios.post<ApiResponse<AttendanceRecord>>(
      '/attendance/login',
      { employeeId, faceImage, location }
    );
    return response.data.data!;
  },

  // Mark Logout
  markLogout: async (employeeId: string): Promise<AttendanceRecord> => {
    const response = await axios.post<ApiResponse<AttendanceRecord>>(
      '/attendance/logout',
      { employeeId }
    );
    return response.data.data!;
  },

  // Get Today's Attendance
  getTodayAttendance: async (): Promise<AttendanceRecord | null> => {
    const response = await axios.get<ApiResponse<AttendanceRecord | null>>(
      '/attendance/today'
    );
    return response.data.data!;
  },

  // Get Attendance History
  getAttendanceHistory: async (
    startDate?: string,
    endDate?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ records: AttendanceRecord[]; total: number }> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await axios.get<
      ApiResponse<{ records: AttendanceRecord[]; total: number }>
    >(`/attendance/history?${params.toString()}`);
    return response.data.data!;
  },

  // Get Monthly Summary
  getMonthlySummary: async (
    month?: number,
    year?: number
  ): Promise<MonthlyAttendanceSummary> => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());

    const response = await axios.get<ApiResponse<MonthlyAttendanceSummary>>(
      `/attendance/monthly-summary?${params.toString()}`
    );
    return response.data.data!;
  },
};