import { Router } from 'express';
import * as salaryController from '../controllers/salary.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { adminOnly } from '../middlewares/role.middleware';

const router = Router();

/**
 * @route   POST /api/salary/calculate
 * @desc    Calculate monthly salary
 * @access  Private (Admin)
 */
router.post('/calculate', authenticate, adminOnly, salaryController.calculateMonthlySalary);

/**
 * @route   POST /api/salary/calculate-all
 * @desc    Calculate salary for all employees
 * @access  Private (Admin)
 */
router.post('/calculate-all', authenticate, adminOnly, salaryController.calculateSalaryForAll);

/**
 * @route   GET /api/salary/record
 * @desc    Get salary record (current employee)
 * @access  Private (Employee)
 */
router.get('/record', authenticate, salaryController.getSalaryRecord);

/**
 * @route   GET /api/salary/history
 * @desc    Get salary history (current employee)
 * @access  Private (Employee)
 */
router.get('/history', authenticate, salaryController.getSalaryHistory);

/**
 * @route   GET /api/salary/:employeeId
 * @desc    Get salary record by employee ID
 * @access  Private (Admin)
 */
router.get('/:employeeId', authenticate, adminOnly, salaryController.getSalaryRecordByEmployeeId);

/**
 * @route   GET /api/salary/all/records
 * @desc    Get all employees salary
 * @access  Private (Admin)
 */
router.get('/all/records', authenticate, adminOnly, salaryController.getAllEmployeesSalary);

/**
 * @route   POST /api/salary/mark-paid
 * @desc    Mark salary as paid
 * @access  Private (Admin)
 */
router.post('/mark-paid', authenticate, adminOnly, salaryController.markSalaryAsPaid);

export default router;