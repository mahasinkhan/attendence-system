// User & Auth Types
export interface User {
  id: string;
  employeeId?: string;
  email: string;
  fullName: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EMPLOYEE';
  isVerified?: boolean;
  department?: string;
  designation?: string;
  faceImageUrl?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// Employee Types
export interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  dateOfJoining: string;
  department?: string;
  designation?: string;
  faceImageUrl?: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  perDaySalary?: number;
  perHourSalary?: number;
  createdAt: string;
  updatedAt: string;
}

// Attendance Types
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  loginTime?: string;
  logoutTime?: string;
  workingHours: number;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE' | 'HOLIDAY';
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  faceVerificationStatus: boolean;
  locationVerificationStatus: boolean;
  remarks?: string;
}

export interface MonthlyAttendanceSummary {
  employeeId: string;
  employeeName: string;
  month: number;
  year: number;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  leaveDays: number;
  totalWorkingHours: number;
  attendancePercentage: number;
}

// Salary Types
export interface SalaryRecord {
  id: string;
  employeeId: string;
  month: number;
  year: number;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  totalWorkingHours: number;
  basicSalary: number;
  bonuses: number;
  deductions: number;
  netSalary: number;
  isPaid: boolean;
  paidOn?: string;
  remarks?: string;
  employee?: Employee;
}

// Location Types
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: ValidationError[];
  timestamp: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Dashboard Stats
export interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  totalDepartments: number;
  attendancePercentage: number;
}