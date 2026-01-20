import { Response } from 'express';
import { AuthRequest } from '../types/common.types';
import * as salaryService from '../services/salary.service';
import { sendSuccess, sendError } from '../utils/response-formatter.util';
import { asyncHandler, AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';

/**
 * Calculate Monthly Salary (Admin Only)
 */
export const calculateMonthlySalary = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId, month, year } = req.body;

  const salary = await salaryService.calculateMonthlySalary(employeeId, month, year);

  sendSuccess(res, salary, MESSAGES.SALARY.CALCULATED);
});

/**
 * Calculate Salary for All Employees (Admin Only)
 */
export const calculateSalaryForAll = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { month, year } = req.body;

  const salaries = await salaryService.calculateSalaryForAllEmployees(month, year);

  sendSuccess(res, salaries, `Salary calculated for ${salaries.length} employees`);
});

/**
 * Get Salary Record
 */
export const getSalaryRecord = asyncHandler(async (req: AuthRequest, res: Response) => {
  const employeeId = req.user?.employeeId;
  const { month, year } = req.query;

  if (!employeeId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  const currentDate = new Date();
  const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
  const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

  const salary = await salaryService.getSalaryRecord(employeeId, selectedMonth, selectedYear);

  sendSuccess(res, salary, 'Salary record retrieved');
});

/**
 * Get Employee Salary History
 */
export const getSalaryHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const employeeId = req.user?.employeeId;

  if (!employeeId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  const salaries = await salaryService.getEmployeeSalaryHistory(employeeId);

  sendSuccess(res, salaries, 'Salary history retrieved');
});

/**
 * Get Salary Record by Employee ID (Admin)
 */
export const getSalaryRecordByEmployeeId = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId } = req.params;
  const { month, year } = req.query;

  const currentDate = new Date();
  const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
  const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

  const salary = await salaryService.getSalaryRecord(employeeId, selectedMonth, selectedYear);

  sendSuccess(res, salary, 'Salary record retrieved');
});

/**
 * Get All Employees Salary (Admin)
 */
export const getAllEmployeesSalary = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { month, year } = req.query;

  const currentDate = new Date();
  const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
  const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

  // Get all employees
  const { prisma } = await import('../config/database.config');
  const employees = await prisma.employee.findMany({
    where: { isActive: true },
  });

  const salaries = [];

  for (const employee of employees) {
    try {
      const salary = await salaryService.getSalaryRecord(
        employee.employeeId,
        selectedMonth,
        selectedYear
      );
      salaries.push(salary);
    } catch (error) {
      // Skip if salary not found
      continue;
    }
  }

  sendSuccess(res, salaries, 'All employees salary retrieved');
});

/**
 * Mark Salary as Paid (Admin Only)
 */
export const markSalaryAsPaid = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId, month, year } = req.body;

  await salaryService.markSalaryAsPaid(employeeId, month, year);

  sendSuccess(res, null, MESSAGES.SALARY.PAID);
});