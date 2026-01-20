import { Response } from 'express';
import { AuthRequest } from '../types/common.types';
import { sendSuccess, sendError } from '../utils/response-formatter.util';
import { asyncHandler, AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { generateAttendanceReport, generateSalaryReport } from '../services/excel.service';
import { getMonthlyAttendanceSummary } from '../services/attendance.service';
import { getSalaryRecord } from '../services/salary.service';
import { prisma } from '../config/database.config';
import path from 'path';

/**
 * Generate Monthly Attendance Report
 */
export const generateMonthlyAttendanceReport = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { month, year } = req.query;

    const currentDate = new Date();
    const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
    const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

    // Get all active employees
    const employees = await prisma.employee.findMany({
      where: { isActive: true },
    });

    if (employees.length === 0) {
      throw new AppError(MESSAGES.REPORT.NO_DATA, HTTP_STATUS.NOT_FOUND);
    }

    // Get attendance summary for each employee
    const summaries = [];
    for (const employee of employees) {
      const summary = await getMonthlyAttendanceSummary(
        employee.employeeId,
        `${employee.firstName} ${employee.lastName}`,
        selectedMonth,
        selectedYear
      );
      summaries.push(summary);
    }

    // Generate Excel report
    const filePath = await generateAttendanceReport(summaries, selectedMonth, selectedYear);

    sendSuccess(res, { filePath }, MESSAGES.REPORT.GENERATED);
  }
);

/**
 * Download Monthly Attendance Report
 */
export const downloadMonthlyAttendanceReport = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { month, year } = req.query;

    const currentDate = new Date();
    const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
    const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

    // Get all active employees
    const employees = await prisma.employee.findMany({
      where: { isActive: true },
    });

    if (employees.length === 0) {
      throw new AppError(MESSAGES.REPORT.NO_DATA, HTTP_STATUS.NOT_FOUND);
    }

    // Get attendance summary for each employee
    const summaries = [];
    for (const employee of employees) {
      const summary = await getMonthlyAttendanceSummary(
        employee.employeeId,
        `${employee.firstName} ${employee.lastName}`,
        selectedMonth,
        selectedYear
      );
      summaries.push(summary);
    }

    // Generate Excel report
    const filePath = await generateAttendanceReport(summaries, selectedMonth, selectedYear);

    // Send file for download
    res.download(filePath, path.basename(filePath), (err) => {
      if (err) {
        sendError(res, 'Failed to download report', HTTP_STATUS.INTERNAL_SERVER_ERROR);
      }
    });
  }
);

/**
 * Generate Monthly Salary Report
 */
export const generateMonthlySalaryReport = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { month, year } = req.query;

    const currentDate = new Date();
    const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
    const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

    // Get all active employees
    const employees = await prisma.employee.findMany({
      where: { isActive: true },
    });

    if (employees.length === 0) {
      throw new AppError(MESSAGES.REPORT.NO_DATA, HTTP_STATUS.NOT_FOUND);
    }

    // Get salary records for each employee
    const salaries = [];
    for (const employee of employees) {
      try {
        const salary = await getSalaryRecord(employee.employeeId, selectedMonth, selectedYear);
        salaries.push(salary);
      } catch (error) {
        // Skip employees without salary records
        continue;
      }
    }

    if (salaries.length === 0) {
      throw new AppError(MESSAGES.REPORT.NO_DATA, HTTP_STATUS.NOT_FOUND);
    }

    // Generate Excel report
    const filePath = await generateSalaryReport(salaries, selectedMonth, selectedYear);

    sendSuccess(res, { filePath }, MESSAGES.REPORT.GENERATED);
  }
);

/**
 * Download Monthly Salary Report
 */
export const downloadMonthlySalaryReport = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { month, year } = req.query;

    const currentDate = new Date();
    const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
    const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

    // Get all active employees
    const employees = await prisma.employee.findMany({
      where: { isActive: true },
    });

    if (employees.length === 0) {
      throw new AppError(MESSAGES.REPORT.NO_DATA, HTTP_STATUS.NOT_FOUND);
    }

    // Get salary records for each employee
    const salaries = [];
    for (const employee of employees) {
      try {
        const salary = await getSalaryRecord(employee.employeeId, selectedMonth, selectedYear);
        salaries.push(salary);
      } catch (error) {
        continue;
      }
    }

    if (salaries.length === 0) {
      throw new AppError(MESSAGES.REPORT.NO_DATA, HTTP_STATUS.NOT_FOUND);
    }

    // Generate Excel report
    const filePath = await generateSalaryReport(salaries, selectedMonth, selectedYear);

    // Send file for download
    res.download(filePath, path.basename(filePath), (err) => {
      if (err) {
        sendError(res, 'Failed to download report', HTTP_STATUS.INTERNAL_SERVER_ERROR);
      }
    });
  }
);

/**
 * Get Employee Attendance Report
 */
export const getEmployeeAttendanceReport = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const employeeId = req.user?.employeeId;
    const { month, year } = req.query;

    if (!employeeId) {
      throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }

    const currentDate = new Date();
    const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
    const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

    const { getEmployeeByEmployeeId } = await import('../services/employee.service');
    const employee = await getEmployeeByEmployeeId(employeeId);

    const summary = await getMonthlyAttendanceSummary(
      employeeId,
      employee.fullName,
      selectedMonth,
      selectedYear
    );

    sendSuccess(res, summary, 'Employee attendance report retrieved');
  }
);