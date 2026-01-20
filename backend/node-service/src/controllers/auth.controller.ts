import { Response } from 'express';
import { AuthRequest } from '../types/common.types';
import { LoginCredentials } from '../types/auth.types';
import { getEmployeeByEmail, getEmployeeByEmployeeId } from '../services/employee.service';
import { comparePassword } from '../utils/password-hash.util';
import { generateTokens } from '../utils/token-generator.util';
import { sendSuccess, sendError } from '../utils/response-formatter.util';
import { asyncHandler, AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { prisma } from '../config/database.config';

/**
 * Employee Login
 */
export const employeeLogin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId, password } = req.body as LoginCredentials;

  // Get employee by employeeId
  const employee = await prisma.employee.findUnique({
    where: { employeeId },
  });

  if (!employee) {
    throw new AppError(MESSAGES.AUTH.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  // Check if employee is active
  if (!employee.isActive) {
    throw new AppError('Account is deactivated', HTTP_STATUS.FORBIDDEN);
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, employee.password);

  if (!isPasswordValid) {
    throw new AppError(MESSAGES.AUTH.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  // Generate tokens
  const tokens = generateTokens({
    id: employee.id,
    email: employee.email,
    role: employee.role,
    employeeId: employee.employeeId,
  });

  // Prepare response
  const responseData = {
    user: {
      id: employee.id,
      employeeId: employee.employeeId,
      email: employee.email,
      fullName: `${employee.firstName} ${employee.lastName}`,
      role: employee.role,
      isVerified: employee.isVerified,
    },
    tokens,
  };

  sendSuccess(res, responseData, MESSAGES.AUTH.LOGIN_SUCCESS);
});

/**
 * Admin Login
 */
export const adminLogin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { username, email, password } = req.body as LoginCredentials;

  // Find admin by username or email
  const admin = await prisma.admin.findFirst({
    where: {
      OR: [
        { username: username || '' },
        { email: email || '' },
      ],
    },
  });

  if (!admin) {
    throw new AppError(MESSAGES.AUTH.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  // Check if admin is active
  if (!admin.isActive) {
    throw new AppError('Account is deactivated', HTTP_STATUS.FORBIDDEN);
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, admin.password);

  if (!isPasswordValid) {
    throw new AppError(MESSAGES.AUTH.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  // Generate tokens
  const tokens = generateTokens({
    id: admin.id,
    email: admin.email,
    role: admin.role,
  });

  // Prepare response
  const responseData = {
    user: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role,
    },
    tokens,
  };

  sendSuccess(res, responseData, MESSAGES.AUTH.LOGIN_SUCCESS);
});

/**
 * Get Current User Profile
 */
export const getCurrentUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  // Try to find employee first
  let user = await prisma.employee.findUnique({
    where: { id: userId },
    select: {
      id: true,
      employeeId: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      department: true,
      designation: true,
      dateOfJoining: true,
      faceImageUrl: true,
      role: true,
      isActive: true,
      isVerified: true,
    },
  });

  // If not employee, check admin
  if (!user) {
    const admin = await prisma.admin.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
      },
    });

    if (!admin) {
      throw new AppError('User not found', HTTP_STATUS.NOT_FOUND);
    }

    return sendSuccess(res, admin, 'User profile retrieved');
  }

  const userData = {
    ...user,
    fullName: `${user.firstName} ${user.lastName}`,
  };

  sendSuccess(res, userData, 'User profile retrieved');
});

/**
 * Change Password
 */
export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  const { currentPassword, newPassword } = req.body;

  if (!userId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  // Get user (employee or admin)
  let user = await prisma.employee.findUnique({ where: { id: userId } });
  
  if (!user) {
    const admin = await prisma.admin.findUnique({ where: { id: userId } });
    if (!admin) {
      throw new AppError('User not found', HTTP_STATUS.NOT_FOUND);
    }
    user = admin as any;
  }

  // Verify current password
  const isPasswordValid = await comparePassword(currentPassword, user.password);

  if (!isPasswordValid) {
    throw new AppError(MESSAGES.AUTH.PASSWORD_MISMATCH, HTTP_STATUS.BAD_REQUEST);
  }

  // Hash new password
  const { hashPassword } = await import('../utils/password-hash.util');
  const hashedPassword = await hashPassword(newPassword);

  // Update password
  if (req.user?.role === 'EMPLOYEE') {
    await prisma.employee.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  } else {
    await prisma.admin.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }

  sendSuccess(res, null, MESSAGES.AUTH.PASSWORD_CHANGED);
});

/**
 * Logout (Client-side token removal)
 */
export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  sendSuccess(res, null, MESSAGES.AUTH.LOGOUT_SUCCESS);
});