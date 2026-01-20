import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { loginValidator, adminLoginValidator, changePasswordValidator } from '../validators/auth.validator';
import { authLimiter } from '../middlewares/rate-limiter.middleware';

const router = Router();

/**
 * @route   POST /api/auth/employee/login
 * @desc    Employee login
 * @access  Public
 */
router.post(
  '/employee/login',
  authLimiter,
  validate(loginValidator),
  authController.employeeLogin
);

/**
 * @route   POST /api/auth/admin/login
 * @desc    Admin login
 * @access  Public
 */
router.post(
  '/admin/login',
  authLimiter,
  validate(adminLoginValidator),
  authController.adminLogin
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authenticate, authController.getCurrentUser);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change password
 * @access  Private
 */
router.post(
  '/change-password',
  authenticate,
  validate(changePasswordValidator),
  authController.changePassword
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout
 * @access  Private
 */
router.post('/logout', authenticate, authController.logout);

export default router;