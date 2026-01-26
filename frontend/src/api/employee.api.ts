import axios from './axios';
import { ApiResponse, Employee, PaginatedResponse } from '@/types';

export const employeeApi = {
  // Get All Employees
  getAllEmployees: async (
    page: number = 1,
    limit: number = 10,
    department?: string,
    isActive?: boolean
  ): Promise<PaginatedResponse<Employee>> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (department) params.append('department', department);
    if (isActive !== undefined) params.append('isActive', isActive.toString());

    const response = await axios.get<ApiResponse<PaginatedResponse<Employee>>>(
      `/employees?${params.toString()}`
    );
    return response.data.data!;
  },

  // Get Employee by ID
  getEmployeeById: async (id: string): Promise<Employee> => {
    const response = await axios.get<ApiResponse<Employee>>(`/employees/${id}`);
    return response.data.data!;
  },

  // Create Employee
  createEmployee: async (data: any): Promise<Employee> => {
    const response = await axios.post<ApiResponse<Employee>>('/employees', data);
    return response.data.data!;
  },

  // Update Employee
  updateEmployee: async (id: string, data: any): Promise<Employee> => {
    const response = await axios.put<ApiResponse<Employee>>(
      `/employees/${id}`,
      data
    );
    return response.data.data!;
  },

  // Delete Employee
  deleteEmployee: async (id: string): Promise<void> => {
    await axios.delete(`/employees/${id}`);
  },
};