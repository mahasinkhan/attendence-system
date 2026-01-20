import { body, query } from 'express-validator';

/**
 * Mark Login Validation
 */
export const markLoginValidator = [
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required'),
  
  body('faceImage')
    .trim()
    .notEmpty()
    .withMessage('Face image is required'),
  
  body('location')
    .notEmpty()
    .withMessage('Location is required'),
  
  body('location.latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude')
    .toFloat(),
  
  body('location.longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude')
    .toFloat(),
];

/**
 * Mark Logout Validation
 */
export const markLogoutValidator = [
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required'),
];

/**
 * Get Attendance History Validation
 */
export const getAttendanceHistoryValidator = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid start date format')
    .toDate(),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date format')
    .toDate(),
  
  query('status')
    .optional()
    .isIn(['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE', 'HOLIDAY'])
    .withMessage('Invalid attendance status'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
];

/**
 * Monthly Report Validation
 */
export const monthlyReportValidator = [
  query('month')
    .notEmpty()
    .withMessage('Month is required')
    .isInt({ min: 1, max: 12 })
    .withMessage('Month must be between 1 and 12')
    .toInt(),
  
  query('year')
    .notEmpty()
    .withMessage('Year is required')
    .isInt({ min: 2020, max: 2100 })
    .withMessage('Year must be between 2020 and 2100')
    .toInt(),
];

/**
 * Admin Update Attendance Validation
 */
export const updateAttendanceValidator = [
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required'),
  
  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .isISO8601()
    .withMessage('Invalid date format')
    .toDate(),
  
  body('loginTime')
    .optional()
    .isISO8601()
    .withMessage('Invalid login time format')
    .toDate(),
  
  body('logoutTime')
    .optional()
    .isISO8601()
    .withMessage('Invalid logout time format')
    .toDate(),
  
  body('status')
    .optional()
    .isIn(['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE', 'HOLIDAY'])
    .withMessage('Invalid attendance status'),
  
  body('remarks')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Remarks must be less than 500 characters'),
];