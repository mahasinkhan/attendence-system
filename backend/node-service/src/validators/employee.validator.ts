import { body, param } from 'express-validator';

/**
 * Create Employee Validation
 */
export const createEmployeeValidator = [
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required')
    .isLength({ min: 3, max: 20 })
    .withMessage('Employee ID must be between 3 and 20 characters')
    .matches(/^[A-Z0-9]+$/)
    .withMessage('Employee ID must contain only uppercase letters and numbers'),
  
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name must contain only letters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name must contain only letters'),
  
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('password')
    .trim()
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format')
    .toDate(),
  
  body('dateOfJoining')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format')
    .toDate(),
  
  body('department')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Department must be less than 50 characters'),
  
  body('designation')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Designation must be less than 50 characters'),
  
  body('perDaySalary')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Per day salary must be a positive number')
    .toFloat(),
  
  body('perHourSalary')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Per hour salary must be a positive number')
    .toFloat(),
];

/**
 * Update Employee Validation
 */
export const updateEmployeeValidator = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required'),
  
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name must contain only letters'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name must contain only letters'),
  
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  
  body('department')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Department must be less than 50 characters'),
  
  body('designation')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Designation must be less than 50 characters'),
  
  body('perDaySalary')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Per day salary must be a positive number')
    .toFloat(),
  
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

/**
 * Employee ID Parameter Validation
 */
export const employeeIdValidator = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required'),
];