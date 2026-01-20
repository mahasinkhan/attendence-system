export const MESSAGES = {
  // Auth Messages
  AUTH: {
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logout successful',
    INVALID_CREDENTIALS: 'Invalid credentials',
    UNAUTHORIZED: 'Unauthorized access',
    TOKEN_EXPIRED: 'Token has expired',
    TOKEN_INVALID: 'Invalid token',
    PASSWORD_CHANGED: 'Password changed successfully',
    PASSWORD_MISMATCH: 'Current password is incorrect',
  },

  // Employee Messages
  EMPLOYEE: {
    CREATED: 'Employee created successfully',
    UPDATED: 'Employee updated successfully',
    DELETED: 'Employee deleted successfully',
    NOT_FOUND: 'Employee not found',
    ALREADY_EXISTS: 'Employee already exists',
    FACE_REGISTERED: 'Face registered successfully',
    FACE_NOT_REGISTERED: 'Face not registered for this employee',
  },

  // Attendance Messages
  ATTENDANCE: {
    LOGIN_SUCCESS: 'Login marked successfully',
    LOGOUT_SUCCESS: 'Logout marked successfully',
    ALREADY_LOGGED_IN: 'Already logged in today',
    NOT_LOGGED_IN: 'Not logged in yet',
    FACE_VERIFICATION_FAILED: 'Face verification failed',
    LOCATION_VERIFICATION_FAILED: 'Location verification failed - Not at office',
    NOT_FOUND: 'Attendance record not found',
  },

  // Salary Messages
  SALARY: {
    CALCULATED: 'Salary calculated successfully',
    PAID: 'Salary marked as paid',
    NOT_FOUND: 'Salary record not found',
    ALREADY_CALCULATED: 'Salary already calculated for this month',
  },

  // Admin Messages
  ADMIN: {
    ACCESS_DENIED: 'Admin access required',
    CONFIG_UPDATED: 'Configuration updated successfully',
  },

  // Validation Messages
  VALIDATION: {
    REQUIRED_FIELD: 'This field is required',
    INVALID_EMAIL: 'Invalid email format',
    INVALID_DATE: 'Invalid date format',
    INVALID_EMPLOYEE_ID: 'Invalid employee ID format',
    PASSWORD_TOO_WEAK: 'Password is too weak',
  },

  // General Messages
  GENERAL: {
    SUCCESS: 'Operation completed successfully',
    ERROR: 'An error occurred',
    NOT_FOUND: 'Resource not found',
    INVALID_REQUEST: 'Invalid request',
    SERVER_ERROR: 'Internal server error',
  },

  // Report Messages
  REPORT: {
    GENERATED: 'Report generated successfully',
    DOWNLOAD_SUCCESS: 'Report downloaded successfully',
    NO_DATA: 'No data available for the selected period',
  },
};

export default MESSAGES;