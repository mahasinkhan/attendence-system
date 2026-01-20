import { Response } from 'express';
import { AuthRequest } from '../types/common.types';
import * as attendanceService from '../services/attendance.service';
import { verifyLocation } from '../services/location.service';
import { sendSuccess, sendError } from '../utils/response-formatter.util';
import { asyncHandler, AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';
import axios from 'axios';
import { config } from '../config/env.config';

/**
 * Mark Login (with face & location verification)
 */
export const markLogin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId, faceImage, location } = req.body;

  // Verify location
  const locationVerified = verifyLocation(location);

  if (!locationVerified) {
    throw new AppError(
      MESSAGES.ATTENDANCE.LOCATION_VERIFICATION_FAILED,
      HTTP_STATUS.FORBIDDEN
    );
  }

  // Verify face with Python service
  let faceVerified = false;
  try {
    const faceResponse = await axios.post(`${config.PYTHON_SERVICE_URL}/verify-face`, {
      employeeId,
      faceImage,
    });
    faceVerified = faceResponse.data.verified;
  } catch (error) {
    throw new AppError('Face verification service unavailable', HTTP_STATUS.SERVICE_UNAVAILABLE);
  }

  if (!faceVerified) {
    throw new AppError(MESSAGES.ATTENDANCE.FACE_VERIFICATION_FAILED, HTTP_STATUS.FORBIDDEN);
  }

  // Get employee name
  const { getEmployeeByEmployeeId } = await import('../services/employee.service');
  const employee = await getEmployeeByEmployeeId(employeeId);

  // Mark login
  const attendance = await attendanceService.markLogin(
    employeeId,
    employee.fullName,
    location,
    faceVerified,
    locationVerified
  );

  sendSuccess(res, attendance, MESSAGES.ATTENDANCE.LOGIN_SUCCESS);
});

/**
 * Mark Logout
 */
export const markLogout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId } = req.body;

  const attendance = await attendanceService.markLogout(employeeId);

  sendSuccess(res, attendance, MESSAGES.ATTENDANCE.LOGOUT_SUCCESS);
});

/**
 * Get Today's Attendance
 */
export const getTodayAttendance = asyncHandler(async (req: AuthRequest, res: Response) => {
  const employeeId = req.user?.employeeId;

  if (!employeeId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  const attendance = await attendanceService.getTodayAttendance(employeeId);

  sendSuccess(res, attendance, 'Today\'s attendance retrieved');
});

/**
 * Get Attendance History
 */
export const getAttendanceHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const employeeId = req.user?.employeeId;
  const { startDate, endDate, page, limit } = req.query;

  if (!employeeId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  const start = startDate ? new Date(startDate as string) : new Date(new Date().setDate(1));
  const end = endDate ? new Date(endDate as string) : new Date();

  const result = await attendanceService.getAttendanceHistory(
    employeeId,
    start,
    end,
    page ? parseInt(page as string) : 1,
    limit ? parseInt(limit as string) : 10
  );

  sendSuccess(res, result, 'Attendance history retrieved');
});

/**
 * Get Monthly Attendance Summary
 */
export const getMonthlyAttendanceSummary = asyncHandler(async (req: AuthRequest, res: Response) => {
  const employeeId = req.user?.employeeId;
  const { month, year } = req.query;

  if (!employeeId) {
    throw new AppError(MESSAGES.AUTH.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  const { getEmployeeByEmployeeId } = await import('../services/employee.service');
  const employee = await getEmployeeByEmployeeId(employeeId);

  const currentDate = new Date();
  const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
  const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

  const summary = await attendanceService.getMonthlyAttendanceSummary(
    employeeId,
    employee.fullName,
    selectedMonth,
    selectedYear
  );

  sendSuccess(res, summary, 'Monthly attendance summary retrieved');
});

/**
 * Get All Employees Attendance (Admin)
 */
export const getAllEmployeesAttendance = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { date } = req.query;
  const selectedDate = date ? new Date(date as string) : new Date();

  // This would need to be implemented in attendance service
  // For now, return a placeholder
  sendSuccess(res, [], 'All employees attendance retrieved');
});

/**
 * Update Attendance (Admin Only)
 */
export const updateAttendance = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId, date, loginTime, logoutTime, status, remarks } = req.body;

  const attendance = await attendanceService.updateAttendance(employeeId, new Date(date), {
    loginTime: loginTime ? new Date(loginTime) : undefined,
    logoutTime: logoutTime ? new Date(logoutTime) : undefined,
    status,
    remarks,
  });

  sendSuccess(res, attendance, 'Attendance updated successfully');
});