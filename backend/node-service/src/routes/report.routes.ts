import { Router } from 'express';
import * as reportController from '../controllers/report.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { adminOnly } from '../middlewares/role.middleware';

const router = Router();

/**
 * @route   GET /api/reports/attendance/generate
 * @desc    Generate monthly attendance report
 * @access  Private (Admin)
 */
router.get(
  '/attendance/generate',
  authenticate,
  adminOnly,
  reportController.generateMonthlyAttendanceReport
);

/**
 * @route   GET /api/reports/attendance/download
 * @desc    Download monthly attendance report
 * @access  Private (Admin)
 */
router.get(
  '/attendance/download',
  authenticate,
  adminOnly,
  reportController.downloadMonthlyAttendanceReport
);

/**
 * @route   GET /api/reports/salary/generate
 * @desc    Generate monthly salary report
 * @access  Private (Admin)
 */
router.get(
  '/salary/generate',
  authenticate,
  adminOnly,
  reportController.generateMonthlySalaryReport
);

/**
 * @route   GET /api/reports/salary/download
 * @desc    Download monthly salary report
 * @access  Private (Admin)
 */
router.get(
  '/salary/download',
  authenticate,
  adminOnly,
  reportController.downloadMonthlySalaryReport
);

/**
 * @route   GET /api/reports/employee/attendance
 * @desc    Get employee attendance report
 * @access  Private (Employee)
 */
router.get('/employee/attendance', authenticate, reportController.getEmployeeAttendanceReport);

export default router;