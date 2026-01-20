import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';
import { MonthlyAttendanceSummary } from '../types/attendance.types';
import { getMonthName } from '../utils/date-helper.util';

/**
 * Generate monthly attendance report Excel
 */
export const generateAttendanceReport = async (
  summaries: MonthlyAttendanceSummary[],
  month: number,
  year: number
): Promise<string> => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Attendance Report');

  // Set column headers
  worksheet.columns = [
    { header: 'Employee ID', key: 'employeeId', width: 15 },
    { header: 'Employee Name', key: 'employeeName', width: 25 },
    { header: 'Total Working Days', key: 'totalWorkingDays', width: 18 },
    { header: 'Present Days', key: 'presentDays', width: 15 },
    { header: 'Absent Days', key: 'absentDays', width: 15 },
    { header: 'Half Days', key: 'halfDays', width: 12 },
    { header: 'Leave Days', key: 'leaveDays', width: 12 },
    { header: 'Total Hours', key: 'totalWorkingHours', width: 15 },
    { header: 'Attendance %', key: 'attendancePercentage', width: 15 },
  ];

  // Style header row
  worksheet.getRow(1).font = { bold: true, size: 12 };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' },
  };
  worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

  // Add data rows
  summaries.forEach((summary) => {
    worksheet.addRow({
      employeeId: summary.employeeId,
      employeeName: summary.employeeName,
      totalWorkingDays: summary.totalWorkingDays,
      presentDays: summary.presentDays,
      absentDays: summary.absentDays,
      halfDays: summary.halfDays,
      leaveDays: summary.leaveDays,
      totalWorkingHours: summary.totalWorkingHours,
      attendancePercentage: `${summary.attendancePercentage}%`,
    });
  });

  // Add borders to all cells
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  });

  // Create reports directory if it doesn't exist
  const reportsDir = path.join(process.cwd(), 'reports', 'attendance');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  // Generate file path
  const fileName = `attendance-report-${getMonthName(month)}-${year}.xlsx`;
  const filePath = path.join(reportsDir, fileName);

  // Save file
  await workbook.xlsx.writeFile(filePath);

  return filePath;
};

/**
 * Generate monthly salary report Excel
 */
export const generateSalaryReport = async (
  salaries: any[],
  month: number,
  year: number
): Promise<string> => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Salary Report');

  // Set column headers
  worksheet.columns = [
    { header: 'Employee ID', key: 'employeeId', width: 15 },
    { header: 'Employee Name', key: 'employeeName', width: 25 },
    { header: 'Department', key: 'department', width: 20 },
    { header: 'Working Days', key: 'totalWorkingDays', width: 15 },
    { header: 'Present Days', key: 'presentDays', width: 15 },
    { header: 'Basic Salary', key: 'basicSalary', width: 15 },
    { header: 'Bonuses', key: 'bonuses', width: 12 },
    { header: 'Deductions', key: 'deductions', width: 12 },
    { header: 'Net Salary', key: 'netSalary', width: 15 },
    { header: 'Status', key: 'isPaid', width: 12 },
  ];

  // Style header row
  worksheet.getRow(1).font = { bold: true, size: 12 };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF70AD47' },
  };
  worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

  // Add data rows
  salaries.forEach((salary) => {
    worksheet.addRow({
      employeeId: salary.employee.employeeId,
      employeeName: `${salary.employee.firstName} ${salary.employee.lastName}`,
      department: salary.employee.department || 'N/A',
      totalWorkingDays: salary.totalWorkingDays,
      presentDays: salary.presentDays,
      basicSalary: `₹${salary.basicSalary.toFixed(2)}`,
      bonuses: `₹${salary.bonuses.toFixed(2)}`,
      deductions: `₹${salary.deductions.toFixed(2)}`,
      netSalary: `₹${salary.netSalary.toFixed(2)}`,
      isPaid: salary.isPaid ? 'Paid' : 'Pending',
    });
  });

  // Add borders to all cells
  worksheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  });

  // Create reports directory if it doesn't exist
  const reportsDir = path.join(process.cwd(), 'reports', 'salary');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  // Generate file path
  const fileName = `salary-report-${getMonthName(month)}-${year}.xlsx`;
  const filePath = path.join(reportsDir, fileName);

  // Save file
  await workbook.xlsx.writeFile(filePath);

  return filePath;
};