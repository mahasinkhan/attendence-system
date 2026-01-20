import { prisma } from '../config/database.config';
import { hashPassword } from '../utils/password-hash.util';
import { CreateEmployeeDTO, UpdateEmployeeDTO, EmployeeResponseDTO } from '../types/employee.types';
import { AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';

/**
 * Create new employee
 */
export const createEmployee = async (data: CreateEmployeeDTO): Promise<EmployeeResponseDTO> => {
  // Check if employee already exists
  const existingEmployee = await prisma.employee.findFirst({
    where: {
      OR: [
        { employeeId: data.employeeId },
        { email: data.email },
      ],
    },
  });

  if (existingEmployee) {
    throw new AppError(MESSAGES.EMPLOYEE.ALREADY_EXISTS, HTTP_STATUS.CONFLICT);
  }

  // Hash password
  const hashedPassword = await hashPassword(data.password);

  // Create employee
  const employee = await prisma.employee.create({
    data: {
      ...data,
      password: hashedPassword,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      dateOfJoining: data.dateOfJoining ? new Date(data.dateOfJoining) : new Date(),
    },
  });

  return formatEmployeeResponse(employee);
};

/**
 * Get employee by ID
 */
export const getEmployeeById = async (id: string): Promise<EmployeeResponseDTO> => {
  const employee = await prisma.employee.findUnique({
    where: { id },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return formatEmployeeResponse(employee);
};

/**
 * Get employee by employee ID
 */
export const getEmployeeByEmployeeId = async (employeeId: string): Promise<EmployeeResponseDTO> => {
  const employee = await prisma.employee.findUnique({
    where: { employeeId },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return formatEmployeeResponse(employee);
};

/**
 * Get employee by email
 */
export const getEmployeeByEmail = async (email: string): Promise<any> => {
  const employee = await prisma.employee.findUnique({
    where: { email },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return employee; // Return with password for authentication
};

/**
 * Get all employees
 */
export const getAllEmployees = async (filters?: {
  department?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}): Promise<{ employees: EmployeeResponseDTO[]; total: number }> => {
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (filters?.department) {
    where.department = filters.department;
  }

  if (filters?.isActive !== undefined) {
    where.isActive = filters.isActive;
  }

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.employee.count({ where }),
  ]);

  return {
    employees: employees.map(formatEmployeeResponse),
    total,
  };
};

/**
 * Update employee
 */
export const updateEmployee = async (
  id: string,
  data: UpdateEmployeeDTO
): Promise<EmployeeResponseDTO> => {
  // Check if employee exists
  const existingEmployee = await prisma.employee.findUnique({
    where: { id },
  });

  if (!existingEmployee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  // Update employee
  const employee = await prisma.employee.update({
    where: { id },
    data: {
      ...data,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
    },
  });

  return formatEmployeeResponse(employee);
};

/**
 * Delete employee
 */
export const deleteEmployee = async (id: string): Promise<void> => {
  const employee = await prisma.employee.findUnique({
    where: { id },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  await prisma.employee.delete({
    where: { id },
  });
};

/**
 * Update face image details
 */
export const updateFaceImage = async (
  employeeId: string,
  faceImageUrl: string,
  faceImageKey: string,
  faceEncodingId?: string
): Promise<void> => {
  await prisma.employee.update({
    where: { employeeId },
    data: {
      faceImageUrl,
      faceImageKey,
      faceEncodingId,
      isVerified: true,
    },
  });
};

/**
 * Format employee response (remove sensitive data)
 */
const formatEmployeeResponse = (employee: any): EmployeeResponseDTO => {
  return {
    id: employee.id,
    employeeId: employee.employeeId,
    firstName: employee.firstName,
    lastName: employee.lastName,
    fullName: `${employee.firstName} ${employee.lastName}`,
    email: employee.email,
    phone: employee.phone,
    dateOfBirth: employee.dateOfBirth,
    dateOfJoining: employee.dateOfJoining,
    department: employee.department,
    designation: employee.designation,
    faceImageUrl: employee.faceImageUrl,
    role: employee.role,
    isActive: employee.isActive,
    isVerified: employee.isVerified,
    perDaySalary: employee.perDaySalary,
    perHourSalary: employee.perHourSalary,
    createdAt: employee.createdAt,
    updatedAt: employee.updatedAt,
  };
};