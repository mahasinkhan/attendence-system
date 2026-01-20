// Employee Creation DTO
export interface CreateEmployeeDTO {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  dateOfBirth?: Date | string;
  dateOfJoining?: Date | string;
  department?: string;
  designation?: string;
  perDaySalary?: number;
  perHourSalary?: number;
}

// Employee Update DTO
export interface UpdateEmployeeDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date | string;
  department?: string;
  designation?: string;
  perDaySalary?: number;
  perHourSalary?: number;
  isActive?: boolean;
}

// Employee Response DTO
export interface EmployeeResponseDTO {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: Date;
  dateOfJoining: Date;
  department?: string;
  designation?: string;
  faceImageUrl?: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  perDaySalary?: number;
  perHourSalary?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Employee Profile DTO
export interface EmployeeProfileDTO {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  dateOfJoining: Date;
  faceImageUrl?: string;
}

// Face Registration DTO
export interface FaceRegistrationDTO {
  employeeId: string;
  faceImage: string; // Base64 or file path
}