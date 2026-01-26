import axios from './axios';
import { ApiResponse, DashboardStats } from '@/types';

export const adminApi = {
  // Get Dashboard Statistics
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await axios.get<ApiResponse<DashboardStats>>(
      '/admin/dashboard/stats'
    );
    return response.data.data!;
  },

  // Get Recent Activities
  getRecentActivities: async (limit: number = 10): Promise<any[]> => {
    const response = await axios.get<ApiResponse<any[]>>(
      `/admin/activities?limit=${limit}`
    );
    return response.data.data!;
  },

  // Get Employee Statistics
  getEmployeeStats: async (
    employeeId: string,
    month?: number,
    year?: number
  ): Promise<any> => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());

    const response = await axios.get<ApiResponse<any>>(
      `/admin/employee-stats/${employeeId}?${params.toString()}`
    );
    return response.data.data!;
  },
};