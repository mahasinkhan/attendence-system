import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { adminOnly } from '../middlewares/role.middleware';

const router = Router();

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin)
 */
router.get('/dashboard/stats', authenticate, adminOnly, adminController.getDashboardStats);

/**
 * @route   GET /api/admin/config
 * @desc    Get system configuration
 * @access  Private (Admin)
 */
router.get('/config', authenticate, adminOnly, adminController.getSystemConfig);

/**
 * @route   POST /api/admin/config
 * @desc    Update system configuration
 * @access  Private (Admin)
 */
router.post('/config', authenticate, adminOnly, adminController.updateSystemConfig);

/**
 * @route   GET /api/admin/geo-fence
 * @desc    Get geo-fence configuration
 * @access  Private (Admin)
 */
router.get('/geo-fence', authenticate, adminOnly, adminController.getGeoFenceConfig);

/**
 * @route   POST /api/admin/geo-fence
 * @desc    Update geo-fence configuration
 * @access  Private (Admin)
 */
router.post('/geo-fence', authenticate, adminOnly, adminController.updateGeoFenceConfig);

/**
 * @route   GET /api/admin/activities
 * @desc    Get recent activities
 * @access  Private (Admin)
 */
router.get('/activities', authenticate, adminOnly, adminController.getRecentActivities);

/**
 * @route   GET /api/admin/employee-stats/:employeeId
 * @desc    Get employee statistics
 * @access  Private (Admin)
 */
router.get('/employee-stats/:employeeId', authenticate, adminOnly, adminController.getEmployeeStats);

export default router;