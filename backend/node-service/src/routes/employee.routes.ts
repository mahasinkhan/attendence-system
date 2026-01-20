import { Router } from 'express';
import * as employeeController from '../controllers/employee.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { adminOnly } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import {
  createEmployeeValidator,
  updateEmployeeValidator,
  employeeIdValidator,
} from '../validators/employee.validator';

const router = Router();

/**
 * @route   GET /api/employees/profile
 * @desc    Get my profile
 * @access  Private (Employee)
 */
router.get('/profile', authenticate, employeeController.getMyProfile);

/**
 * @route   PUT /api/employees/profile
 * @desc    Update my profile
 * @access  Private (Employee)
 */
router.put('/profile', authenticate, employeeController.updateMyProfile);

/**
 * @route   POST /api/employees
 * @desc    Create new employee
 * @access  Private (Admin)
 */
router.post(
  '/',
  authenticate,
  adminOnly,
  validate(createEmployeeValidator),
  employeeController.createEmployee
);

/**
 * @route   GET /api/employees
 * @desc    Get all employees
 * @access  Private (Admin)
 */
router.get('/', authenticate, adminOnly, employeeController.getAllEmployees);

/**
 * @route   GET /api/employees/:id
 * @desc    Get employee by ID
 * @access  Private (Admin)
 */
router.get(
  '/:id',
  authenticate,
  adminOnly,
  validate(employeeIdValidator),
  employeeController.getEmployeeById
);

/**
 * @route   GET /api/employees/employee-id/:employeeId
 * @desc    Get employee by employee ID
 * @access  Private (Admin)
 */
router.get(
  '/employee-id/:employeeId',
  authenticate,
  adminOnly,
  employeeController.getEmployeeByEmployeeId
);

/**
 * @route   PUT /api/employees/:id
 * @desc    Update employee
 * @access  Private (Admin)
 */
router.put(
  '/:id',
  authenticate,
  adminOnly,
  validate(updateEmployeeValidator),
  employeeController.updateEmployee
);

/**
 * @route   DELETE /api/employees/:id
 * @desc    Delete employee
 * @access  Private (Admin)
 */
router.delete(
  '/:id',
  authenticate,
  adminOnly,
  validate(employeeIdValidator),
  employeeController.deleteEmployee
);

export default router;