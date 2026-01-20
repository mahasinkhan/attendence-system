import { Location } from './common.types';

// Attendance Status Enum
export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  HALF_DAY = 'HALF_DAY',
  LEAVE = 'LEAVE',
  HOLIDAY = 'HOLIDAY',
}

// Login Request DTO
export interface LoginRequestDTO {
  employeeId: string;
  faceImage: string; // Base64
  location: Location;
}

// Logout Request DTO
export interface LogoutRequestDTO {
  employeeId: string;
}

// Attendance Record DTO
export interface AttendanceRecordDTO {
  id: string;
  employeeId: string;
  employeeName: string;
  date: Date;
  loginTime?: Date;
  logoutTime?: Date;
  workingHours: number;
  status: AttendanceStatus;
  location?: Location;
  faceVerificationStatus: boolean;
  locationVerificationStatus: boolean;
  remarks?: string;
}

// Monthly Attendance Summary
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

// Attendance Report Filter
export interface AttendanceReportFilter {
  employeeId?: string;
  startDate: Date;
  endDate: Date;
  status?: AttendanceStatus;
}