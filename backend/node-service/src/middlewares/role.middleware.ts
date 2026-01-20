import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/common.types';
import { AppError } from './error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { EMPLOYEE_ROLE } from '../constants/status.constant';

/**
 * Role-based authorization middleware
 * @param allowedRoles - Array of allowed roles
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
      }

      // Check if user has required role
      if (!allowedRoles.includes(req.user.role)) {
        throw new AppError(MESSAGES.ADMIN.ACCESS_DENIED, HTTP_STATUS.FORBIDDEN);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Admin only middleware
 */
export const adminOnly = authorize(EMPLOYEE_ROLE.ADMIN, EMPLOYEE_ROLE.SUPER_ADMIN);

/**
 * Super admin only middleware
 */
export const superAdminOnly = authorize(EMPLOYEE_ROLE.SUPER_ADMIN);

/**
 * Employee and above middleware
 */
export const employeeAndAbove = authorize(
  EMPLOYEE_ROLE.EMPLOYEE,
  EMPLOYEE_ROLE.ADMIN,
  EMPLOYEE_ROLE.SUPER_ADMIN
);