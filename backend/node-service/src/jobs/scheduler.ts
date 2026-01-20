import cron from 'node-cron';
import { calculateMonthlySalaries } from './salary-calculation.job';
import { generateMonthlyReports } from './monthly-report.job';
import { logger } from '../utils/logger.util';

/**
 * Initialize all scheduled jobs
 */
export const initializeScheduler = (): void => {
  logger.info('🕐 Initializing scheduled jobs...');

  // Job 1: Calculate Monthly Salaries
  // Runs on the 1st day of every month at 00:01 AM
  cron.schedule('1 0 1 * *', async () => {
    logger.info('⏰ Triggered: Monthly Salary Calculation');
    try {
      await calculateMonthlySalaries();
    } catch (error) {
      logger.error('Salary calculation job failed:', error);
    }
  }, {
    timezone: 'Asia/Kolkata', // Set your timezone
  });

  logger.info('✅ Scheduled: Monthly Salary Calculation (1st of month, 00:01)');

  // Job 2: Generate Monthly Reports
  // Runs on the 2nd day of every month at 02:00 AM
  cron.schedule('0 2 2 * *', async () => {
    logger.info('⏰ Triggered: Monthly Report Generation');
    try {
      await generateMonthlyReports();
    } catch (error) {
      logger.error('Report generation job failed:', error);
    }
  }, {
    timezone: 'Asia/Kolkata',
  });

  logger.info('✅ Scheduled: Monthly Report Generation (2nd of month, 02:00)');

  // Optional: Daily Reminder Job
  // Runs every day at 09:00 AM to remind employees
  cron.schedule('0 9 * * *', async () => {
    logger.info('⏰ Daily Check-in Reminder');
    // You can add email/notification logic here
  }, {
    timezone: 'Asia/Kolkata',
  });

  logger.info('✅ Scheduled: Daily Reminder (Every day, 09:00)');

  logger.info('✨ All scheduled jobs initialized successfully');
};

/**
 * Run specific job manually (for testing)
 */
export const runJobManually = async (jobName: string): Promise<void> => {
  logger.info(`🔧 Running job manually: ${jobName}`);

  switch (jobName) {
    case 'salary-calculation':
      await calculateMonthlySalaries();
      break;
    case 'report-generation':
      await generateMonthlyReports();
      break;
    default:
      logger.error(`Unknown job: ${jobName}`);
  }
};