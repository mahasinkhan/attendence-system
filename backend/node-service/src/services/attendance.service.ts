import AttendanceLog from '../models/mongodb/attendance-log.model';
import { AttendanceRecordDTO, AttendanceStatus, MonthlyAttendanceSummary } from '../types/attendance.types';
import { Location } from '../types/common.types';
import { AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';
import {
  getCurrentDate,
  getStartOfDay,
  getEndOfDay,
  calculateHoursDifference,
  getStartOfMonth,
  getEndOfMonth,
  getWorkingDaysInMonth,
} from '../utils/date-helper.util';
import { config } from '../config/env.config';

/**
 * Mark employee login
 */
export const markLogin = async (
  employeeId: string,
  employeeName: string,
  location: Location,
  faceVerified: boolean,
  locationVerified: boolean
): Promise<AttendanceRecordDTO> => {
  const today = getCurrentDate();

  // Check if already logged in today
  const existingLog = await AttendanceLog.findOne({
    employeeId,
    date: {
      $gte: getStartOfDay(today),
      $lte: getEndOfDay(today),
    },
  });

  if (existingLog && existingLog.loginTime) {
    throw new AppError(MESSAGES.ATTENDANCE.ALREADY_LOGGED_IN, HTTP_STATUS.BAD_REQUEST);
  }

  // Create or update attendance log
  const attendanceLog = existingLog
    ? await AttendanceLog.findByIdAndUpdate(
        existingLog._id,
        {
          loginTime: new Date(),
          location,
          faceVerificationStatus: faceVerified,
          locationVerificationStatus: locationVerified,
          status: AttendanceStatus.PRESENT,
        },
        { new: true }
      )
    : await AttendanceLog.create({
        employeeId,
        employeeName,
        date: today,
        loginTime: new Date(),
        location,
        faceVerificationStatus: faceVerified,
        locationVerificationStatus: locationVerified,
        status: AttendanceStatus.PRESENT,
      });

  return formatAttendanceRecord(attendanceLog);
};

/**
 * Mark employee logout
 */
export const markLogout = async (
  employeeId: string
): Promise<AttendanceRecordDTO> => {
  const today = getCurrentDate();

  // Find today's attendance log
  const attendanceLog = await AttendanceLog.findOne({
    employeeId,
    date: {
      $gte: getStartOfDay(today),
      $lte: getEndOfDay(today),
    },
  });

  if (!attendanceLog) {
    throw new AppError(MESSAGES.ATTENDANCE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  if (!attendanceLog.loginTime) {
    throw new AppError(MESSAGES.ATTENDANCE.NOT_LOGGED_IN, HTTP_STATUS.BAD_REQUEST);
  }

  if (attendanceLog.logoutTime) {
    throw new AppError('Already logged out today', HTTP_STATUS.BAD_REQUEST);
  }

  // Calculate working hours
  const logoutTime = new Date();
  const workingHours = calculateHoursDifference(attendanceLog.loginTime, logoutTime);

  // Determine status based on working hours
  let status = AttendanceStatus.PRESENT;
  if (workingHours < config.HALF_DAY_HOURS) {
    status = AttendanceStatus.HALF_DAY;
  }

  // Update attendance log
  const updatedLog = await AttendanceLog.findByIdAndUpdate(
    attendanceLog._id,
    {
      logoutTime,
      workingHours,
      status,
    },
    { new: true }
  );

  return formatAttendanceRecord(updatedLog!);
};

/**
 * Get today's attendance
 */
export const getTodayAttendance = async (employeeId: string): Promise<AttendanceRecordDTO | null> => {
  const today = getCurrentDate();

  const attendanceLog = await AttendanceLog.findOne({
    employeeId,
    date: {
      $gte: getStartOfDay(today),
      $lte: getEndOfDay(today),
    },
  });

  if (!attendanceLog) {
    return null;
  }

  return formatAttendanceRecord(attendanceLog);
};

/**
 * Get attendance history
 */
export const getAttendanceHistory = async (
  employeeId: string,
  startDate: Date,
  endDate: Date,
  page: number = 1,
  limit: number = 10
): Promise<{ records: AttendanceRecordDTO[]; total: number }> => {
  const skip = (page - 1) * limit;

  const query: any = {
    employeeId,
    date: {
      $gte: getStartOfDay(startDate),
      $lte: getEndOfDay(endDate),
    },
  };

  const [records, total] = await Promise.all([
    AttendanceLog.find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit),
    AttendanceLog.countDocuments(query),
  ]);

  return {
    records: records.map(formatAttendanceRecord),
    total,
  };
};

/**
 * Get monthly attendance summary
 */
export const getMonthlyAttendanceSummary = async (
  employeeId: string,
  employeeName: string,
  month: number,
  year: number
): Promise<MonthlyAttendanceSummary> => {
  const startDate = getStartOfMonth(year, month);
  const endDate = getEndOfMonth(year, month);

  const records = await AttendanceLog.find({
    employeeId,
    date: {
      $gte: startDate,
      $lte: endDate,
    },
  });

  const presentDays = records.filter((r) => r.status === AttendanceStatus.PRESENT).length;
  const absentDays = records.filter((r) => r.status === AttendanceStatus.ABSENT).length;
  const halfDays = records.filter((r) => r.status === AttendanceStatus.HALF_DAY).length;
  const leaveDays = records.filter((r) => r.status === AttendanceStatus.LEAVE).length;
  
  const totalWorkingHours = records.reduce((sum, r) => sum + r.workingHours, 0);
  const totalWorkingDays = getWorkingDaysInMonth(year, month);
  
  const attendancePercentage = totalWorkingDays > 0
    ? Math.round((presentDays / totalWorkingDays) * 100)
    : 0;

  return {
    employeeId,
    employeeName,
    month,
    year,
    totalWorkingDays,
    presentDays,
    absentDays,
    halfDays,
    leaveDays,
    totalWorkingHours: Math.round(totalWorkingHours * 100) / 100,
    attendancePercentage,
  };
};

/**
 * Update attendance (Admin only)
 */
export const updateAttendance = async (
  employeeId: string,
  date: Date,
  data: Partial<AttendanceRecordDTO>
): Promise<AttendanceRecordDTO> => {
  const attendanceLog = await AttendanceLog.findOne({
    employeeId,
    date: {
      $gte: getStartOfDay(date),
      $lte: getEndOfDay(date),
    },
  });

  if (!attendanceLog) {
    throw new AppError(MESSAGES.ATTENDANCE.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
  }

  // Update fields
  if (data.loginTime) attendanceLog.loginTime = data.loginTime;
  if (data.logoutTime) attendanceLog.logoutTime = data.logoutTime;
  if (data.status) attendanceLog.status = data.status;
  if (data.remarks) attendanceLog.remarks = data.remarks;

  // Recalculate working hours if both times are present
  if (attendanceLog.loginTime && attendanceLog.logoutTime) {
    attendanceLog.workingHours = calculateHoursDifference(
      attendanceLog.loginTime,
      attendanceLog.logoutTime
    );
  }

  await attendanceLog.save();

  return formatAttendanceRecord(attendanceLog);
};

/**
 * Format attendance record
 */
const formatAttendanceRecord = (log: any): AttendanceRecordDTO => {
  return {
    id: log._id.toString(),
    employeeId: log.employeeId,
    employeeName: log.employeeName,
    date: log.date,
    loginTime: log.loginTime,
    logoutTime: log.logoutTime,
    workingHours: log.workingHours,
    status: log.status,
    location: log.location,
    faceVerificationStatus: log.faceVerificationStatus,
    locationVerificationStatus: log.locationVerificationStatus,
    remarks: log.remarks,
  };
};