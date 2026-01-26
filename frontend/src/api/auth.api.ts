import axios from './axios';
import { ApiResponse, AuthResponse, User } from '@/types';

export const authApi = {
  // Employee Login
  employeeLogin: async (employeeId: string, password: string): Promise<AuthResponse> => {
    const response = await axios.post<ApiResponse<AuthResponse>>(
      '/auth/employee/login',
      { employeeId, password }
    );
    return response.data.data!;
  },

  // Admin Login
  adminLogin: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await axios.post<ApiResponse<AuthResponse>>(
      '/auth/admin/login',
      { email, password }
    );
    return response.data.data!;
  },

  // Get Current User
  getCurrentUser: async (): Promise<User> => {
    const response = await axios.get<ApiResponse<User>>('/auth/me');
    return response.data.data!;
  },

  // Change Password
  changePassword: async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<void> => {
    await axios.post('/auth/change-password', {
      currentPassword,
      newPassword,
      confirmPassword,
    });
  },

  // Logout
  logout: async (): Promise<void> => {
    await axios.post('/auth/logout');
  },
};