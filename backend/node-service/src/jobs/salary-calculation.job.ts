import { calculateSalaryForAllEmployees } from '../services/salary.service';
import { logger } from '../utils/logger.util';

/**
 * Automatic Monthly Salary Calculation Job
 * Runs on the 1st day of every month at 00:01 AM
 */
export const calculateMonthlySalaries = async (): Promise<void> => {
  try {
    logger.info('Starting automatic monthly salary calculation...');

    // Get previous month and year
    const currentDate = new Date();
    const previousMonth = currentDate.getMonth(); // 0-indexed, so this is actually previous month
    const year = previousMonth === 0 ? currentDate.getFullYear() - 1 : currentDate.getFullYear();
    const month = previousMonth === 0 ? 12 : previousMonth;

    logger.info(`Calculating salaries for ${month}/${year}`);

    // Calculate salaries for all employees
    const results = await calculateSalaryForAllEmployees(month, year);

    logger.info(`✅ Salary calculation completed for ${results.length} employees`);

    // Log individual results
    results.forEach((result) => {
      logger.info(
        `Employee ${result.employeeId}: Net Salary = ₹${result.netSalary} ` +
        `(Present: ${result.presentDays}/${result.totalWorkingDays})`
      );
    });
  } catch (error: any) {
    logger.error('❌ Error in salary calculation job:', error);
    throw error;
  }
};