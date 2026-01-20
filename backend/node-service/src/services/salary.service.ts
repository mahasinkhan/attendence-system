import { prisma } from '../config/database.config';
import AttendanceLog from '../models/mongodb/attendance-log.model';
import { AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { getStartOfMonth, getEndOfMonth, getWorkingDaysInMonth } from '../utils/date-helper.util';
import { config } from '../config/env.config';
import { AttendanceStatus } from '../types/attendance.types';

interface SalaryCalculation {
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
}

/**
 * Calculate salary for an employee for a specific month
 */
export const calculateMonthlySalary = async (
  employeeId: string,
  month: number,
  year: number
): Promise<SalaryCalculation> => {
  // Get employee details
  const employee = await prisma.employee.findUnique({
    where: { employeeId },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  // Check if salary already calculated
  const existingSalary = await prisma.salary.findUnique({
    where: {
      employeeId_month_year: {
        employeeId: employee.id,
        month,
        year,
      },
    },
  });

  if (existingSalary) {
    throw new AppError(MESSAGES.SALARY.ALREADY_CALCULATED, HTTP_STATUS.CONFLICT);
  }

  // Get attendance records for the month
  const startDate = getStartOfMonth(year, month);
  const endDate = getEndOfMonth(year, month);

  const attendanceRecords = await AttendanceLog.find({
    employeeId,
    date: {
      $gte: startDate,
      $lte: endDate,
    },
  });

  // Calculate attendance metrics
  const totalWorkingDays = getWorkingDaysInMonth(year, month);
  const presentDays = attendanceRecords.filter((r) => r.status === AttendanceStatus.PRESENT).length;
  const halfDays = attendanceRecords.filter((r) => r.status === AttendanceStatus.HALF_DAY).length;
  const absentDays = totalWorkingDays - presentDays - halfDays;
  const totalWorkingHours = attendanceRecords.reduce((sum, r) => sum + r.workingHours, 0);

  // Calculate salary
  const perDaySalary = employee.perDaySalary || config.DEFAULT_PER_DAY_SALARY;
  const basicSalary = (presentDays * perDaySalary) + (halfDays * perDaySalary * 0.5);

  // Calculate bonuses (example: perfect attendance bonus)
  let bonuses = 0;
  if (absentDays === 0 && halfDays === 0) {
    bonuses = perDaySalary * 2; // 2 days bonus for perfect attendance
  }

  // Calculate deductions (example: deduct for absents)
  const deductions = absentDays * perDaySalary;

  // Net salary
  const netSalary = basicSalary + bonuses - deductions;

  // Save salary record
  await prisma.salary.create({
    data: {
      employeeId: employee.id,
      month,
      year,
      totalWorkingDays,
      presentDays,
      absentDays,
      halfDays,
      totalWorkingHours: Math.round(totalWorkingHours * 100) / 100,
      basicSalary: Math.round(basicSalary * 100) / 100,
      bonuses: Math.round(bonuses * 100) / 100,
      deductions: Math.round(deductions * 100) / 100,
      netSalary: Math.round(netSalary * 100) / 100,
    },
  });

  return {
    employeeId,
    month,
    year,
    totalWorkingDays,
    presentDays,
    absentDays,
    halfDays,
    totalWorkingHours: Math.round(totalWorkingHours * 100) / 100,
    basicSalary: Math.round(basicSalary * 100) / 100,
    bonuses: Math.round(bonuses * 100) / 100,
    deductions: Math.round(deductions * 100) / 100,
    netSalary: Math.round(netSalary * 100) / 100,
  };
};

/**
 * Calculate salary for all employees for a month
 */
export const calculateSalaryForAllEmployees = async (
  month: number,
  year: number
): Promise<SalaryCalculation[]> => {
  const employees = await prisma.employee.findMany({
    where: { isActive: true },
  });

  const results: SalaryCalculation[] = [];

  for (const employee of employees) {
    try {
      const salary = await calculateMonthlySalary(employee.employeeId, month, year);
      results.push(salary);
    } catch (error: any) {
      // Skip if already calculated
      if (error.message !== MESSAGES.SALARY.ALREADY_CALCULATED) {
        throw error;
      }
    }
  }

  return results;
};

/**
 * Get salary record
 */
export const getSalaryRecord = async (
  employeeId: string,
  month: number,
  year: number
): Promise<any> => {
  const employee = await prisma.employee.findUnique({
    where: { employeeId },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  const salary = await prisma.salary.findUnique({
    where: {
      employeeId_month_year: {
        employeeId: employee.id,
        month,
        year,
      },
    },
    include: {
      employee: {
        select: {
          employeeId: true,
          firstName: true,
          lastName: true,
          email: true,
          department: true,
          designation: true,
        },
      },
    },
  });

  if (!salary) {
    throw new AppError(MESSAGES.SALARY.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  return salary;
};

/**
 * Get all salary records for an employee
 */
export const getEmployeeSalaryHistory = async (
  employeeId: string
): Promise<any[]> => {
  const employee = await prisma.employee.findUnique({
    where: { employeeId },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  const salaries = await prisma.salary.findMany({
    where: { employeeId: employee.id },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });

  return salaries;
};

/**
 * Mark salary as paid
 */
export const markSalaryAsPaid = async (
  employeeId: string,
  month: number,
  year: number
): Promise<void> => {
  const employee = await prisma.employee.findUnique({
    where: { employeeId },
  });

  if (!employee) {
    throw new AppError(MESSAGES.EMPLOYEE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  const salary = await prisma.salary.findUnique({
    where: {
      employeeId_month_year: {
        employeeId: employee.id,
        month,
        year,
      },
    },
  });

  if (!salary) {
    throw new AppError(MESSAGES.SALARY.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  await prisma.salary.update({
    where: { id: salary.id },
    data: {
      isPaid: true,
      paidOn: new Date(),
    },
  });
};