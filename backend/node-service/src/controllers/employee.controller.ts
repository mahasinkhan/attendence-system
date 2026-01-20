import { Response } from 'express';
import { AuthRequest } from '../types/common.types';
import { CreateEmployeeDTO, UpdateEmployeeDTO } from '../types/employee.types';
import * as employeeService from '../services/employee.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response-formatter.util';
import { asyncHandler, AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';

/**
 * Create Employee (Admin Only)
 */
export const createEmployee = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data: CreateEmployeeDTO = req.body;

  const employee = await employeeService.createEmployee(data);

  sendCreated(res, employee, MESSAGES.EMPLOYEE.CREATED);
});

/**
 * Get All Employees (Admin Only)
 */
export const getAllEmployees = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { department, isActive, page, limit } = req.query;

  const filters = {
    department: department as string,
    isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
    page: page ? parseInt(page as string) : 1,
    limit: limit ? parseInt(limit as string) : 10,
  };

  const result = await employeeService.getAllEmployees(filters);

  const response = {
    employees: result.employees,
    pagination: {
      currentPage: filters.page,
      totalPages: Math.ceil(result.total / filters.limit),
      totalItems: result.total,
      itemsPerPage: filters.limit,
      hasNext: filters.page * filters.limit < result.total,
      hasPrev: filters.page > 1,
    },
  };

  sendSuccess(res, response, 'Employees retrieved successfully');
});

/**
 * Get Employee by ID
 */
export const getEmployeeById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const employee = await employeeService.getEmployeeById(id);

  sendSuccess(res, employee, 'Employee retrieved successfully');
});

/**
 * Get Employee by Employee ID
 */
export const getEmployeeByEmployeeId = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId } = req.params;

  const employee = await employeeService.getEmployeeByEmployeeId(employeeId);

  sendSuccess(res, employee, 'Employee retrieved successfully');
});

/**
 * Update Employee (Admin Only)
 */
export const updateEmployee = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const data: UpdateEmployeeDTO = req.body;

  const employee = await employeeService.updateEmployee(id, data);

  sendSuccess(res, employee, MESSAGES.EMPLOYEE.UPDATED);
});

/**
 * Delete Employee (Admin Only)
 */
export const deleteEmployee = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  await employeeService.deleteEmployee(id);

  sendSuccess(res, null, MESSAGES.EMPLOYEE.DELETED);
});

/**
 * Get My Profile (Current Employee)
 */
export const getMyProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  const employee = await employeeService.getEmployeeById(userId);

  sendSuccess(res, employee, 'Profile retrieved successfully');
});

/**
 * Update My Profile (Current Employee)
 */
export const updateMyProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  // Only allow certain fields to be updated by employee
  const allowedFields: UpdateEmployeeDTO = {
    phone: req.body.phone,
  };

  const employee = await employeeService.updateEmployee(userId, allowedFields);

  sendSuccess(res, employee, 'Profile updated successfully');
});