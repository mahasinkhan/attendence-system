import { generateAttendanceReport, generateSalaryReport } from '../services/excel.service';
import { getMonthlyAttendanceSummary } from '../services/attendance.service';
import { getSalaryRecord } from '../services/salary.service';
import { prisma } from '../config/database.config';
import { logger } from '../utils/logger.util';

/**
 * Generate Monthly Reports Job
 * Runs on the 2nd day of every month at 02:00 AM
 */
export const generateMonthlyReports = async (): Promise<void> => {
  try {
    logger.info('Starting monthly report generation...');

    // Get previous month and year
    const currentDate = new Date();
    const previousMonth = currentDate.getMonth();
    const year = previousMonth === 0 ? currentDate.getFullYear() - 1 : currentDate.getFullYear();
    const month = previousMonth === 0 ? 12 : previousMonth;

    logger.info(`Generating reports for ${month}/${year}`);

    // Get all active employees
    const employees = await prisma.employee.findMany({
      where: { isActive: true },
    });

    logger.info(`Found ${employees.length} active employees`);

    // Generate Attendance Report
    logger.info('Generating attendance report...');
    const attendanceSummaries = [];

    for (const employee of employees) {
      try {
        const summary = await getMonthlyAttendanceSummary(
          employee.employeeId,
          `${employee.firstName} ${employee.lastName}`,
          month,
          year
        );
        attendanceSummaries.push(summary);
      } catch (error) {
        logger.error(`Failed to get attendance for ${employee.employeeId}:`, error);
      }
    }

    if (attendanceSummaries.length > 0) {
      const attendanceReportPath = await generateAttendanceReport(
        attendanceSummaries,
        month,
        year
      );
      logger.info(`✅ Attendance report generated: ${attendanceReportPath}`);
    }

    // Generate Salary Report
    logger.info('Generating salary report...');
    const salaryRecords = [];

    for (const employee of employees) {
      try {
        const salary = await getSalaryRecord(employee.employeeId, month, year);
        salaryRecords.push(salary);
      } catch (error) {
        logger.error(`Failed to get salary for ${employee.employeeId}:`, error);
      }
    }

    if (salaryRecords.length > 0) {
      const salaryReportPath = await generateSalaryReport(salaryRecords, month, year);
      logger.info(`✅ Salary report generated: ${salaryReportPath}`);
    }

    logger.info('✅ Monthly report generation completed');
  } catch (error: any) {
    logger.error('❌ Error in monthly report generation job:', error);
    throw error;
  }
};