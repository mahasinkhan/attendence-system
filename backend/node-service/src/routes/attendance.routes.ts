import { Router } from 'express';
import * as attendanceController from '../controllers/attendance.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { adminOnly } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import {
  markLoginValidator,
  markLogoutValidator,
  getAttendanceHistoryValidator,
  monthlyReportValidator,
  updateAttendanceValidator,
} from '../validators/attendance.validator';
import { attendanceLimiter } from '../middlewares/rate-limiter.middleware';

const router = Router();

/**
 * @route   POST /api/attendance/login
 * @desc    Mark login
 * @access  Public (with face & location verification)
 */
router.post(
  '/login',
  attendanceLimiter,
  validate(markLoginValidator),
  attendanceController.markLogin
);

/**
 * @route   POST /api/attendance/logout
 * @desc    Mark logout
 * @access  Public
 */
router.post(
  '/logout',
  attendanceLimiter,
  validate(markLogoutValidator),
  attendanceController.markLogout
);

/**
 * @route   GET /api/attendance/today
 * @desc    Get today's attendance
 * @access  Private (Employee)
 */
router.get('/today', authenticate, attendanceController.getTodayAttendance);

/**
 * @route   GET /api/attendance/history
 * @desc    Get attendance history
 * @access  Private (Employee)
 */
router.get(
  '/history',
  authenticate,
  validate(getAttendanceHistoryValidator),
  attendanceController.getAttendanceHistory
);

/**
 * @route   GET /api/attendance/monthly-summary
 * @desc    Get monthly attendance summary
 * @access  Private (Employee)
 */
router.get(
  '/monthly-summary',
  authenticate,
  validate(monthlyReportValidator),
  attendanceController.getMonthlyAttendanceSummary
);

/**
 * @route   GET /api/attendance/all
 * @desc    Get all employees attendance
 * @access  Private (Admin)
 */
router.get('/all', authenticate, adminOnly, attendanceController.getAllEmployeesAttendance);

/**
 * @route   PUT /api/attendance/update
 * @desc    Update attendance
 * @access  Private (Admin)
 */
router.put(
  '/update',
  authenticate,
  adminOnly,
  validate(updateAttendanceValidator),
  attendanceController.updateAttendance
);

export default router;