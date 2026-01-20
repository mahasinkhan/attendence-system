import { Response } from 'express';
import { AuthRequest } from '../types/common.types';
import { sendSuccess } from '../utils/response-formatter.util';
import { asyncHandler } from '../middlewares/error-handler.middleware';
import { prisma } from '../config/database.config';
import AttendanceLog from '../models/mongodb/attendance-log.model';

/**
 * Get Dashboard Statistics
 */
export const getDashboardStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get total employees
  const totalEmployees = await prisma.employee.count({
    where: { isActive: true },
  });

  // Get today's present employees
  const presentToday = await AttendanceLog.countDocuments({
    date: { $gte: today },
    status: 'PRESENT',
  });

  // Get today's absent employees
  const absentToday = totalEmployees - presentToday;

  // Get total departments
  const departments = await prisma.employee.findMany({
    where: { isActive: true },
    select: { department: true },
    distinct: ['department'],
  });

  const stats = {
    totalEmployees,
    presentToday,
    absentToday,
    totalDepartments: departments.length,
    attendancePercentage: totalEmployees > 0 
      ? Math.round((presentToday / totalEmployees) * 100) 
      : 0,
  };

  sendSuccess(res, stats, 'Dashboard statistics retrieved');
});

/**
 * Get System Configuration
 */
export const getSystemConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
  const configs = await prisma.systemConfig.findMany();

  const configMap = configs.reduce((acc, config) => {
    acc[config.key] = config.value;
    return acc;
  }, {} as Record<string, string>);

  sendSuccess(res, configMap, 'System configuration retrieved');
});

/**
 * Update System Configuration
 */
export const updateSystemConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { key, value, description } = req.body;

  const config = await prisma.systemConfig.upsert({
    where: { key },
    update: { value, description },
    create: { key, value, description },
  });

  sendSuccess(res, config, 'System configuration updated');
});

/**
 * Get Geo-Fence Configuration
 */
export const getGeoFenceConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
  const geoFences = await prisma.geoFence.findMany({
    where: { isActive: true },
  });

  sendSuccess(res, geoFences, 'Geo-fence configuration retrieved');
});

/**
 * Update Geo-Fence Configuration
 */
export const updateGeoFenceConfig = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { locationName, latitude, longitude, radiusMeters } = req.body;

  const geoFence = await prisma.geoFence.create({
    data: {
      locationName,
      latitude,
      longitude,
      radiusMeters,
    },
  });

  sendSuccess(res, geoFence, 'Geo-fence configuration updated');
});

/**
 * Get Recent Activities
 */
export const getRecentActivities = asyncHandler(async (req: AuthRequest, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

  const recentAttendance = await AttendanceLog.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('employeeId employeeName loginTime logoutTime status date');

  sendSuccess(res, recentAttendance, 'Recent activities retrieved');
});

/**
 * Get Employee Statistics
 */
export const getEmployeeStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId } = req.params;
  const { month, year } = req.query;

  const currentDate = new Date();
  const selectedMonth = month ? parseInt(month as string) : currentDate.getMonth() + 1;
  const selectedYear = year ? parseInt(year as string) : currentDate.getFullYear();

  // Get employee
  const employee = await prisma.employee.findUnique({
    where: { employeeId },
  });

  if (!employee) {
    return sendSuccess(res, null, 'Employee not found');
  }

  // Get attendance summary
  const { getMonthlyAttendanceSummary } = await import('../services/attendance.service');
  const attendanceSummary = await getMonthlyAttendanceSummary(
    employeeId,
    `${employee.firstName} ${employee.lastName}`,
    selectedMonth,
    selectedYear
  );

  // Get salary record
  try {
    const { getSalaryRecord } = await import('../services/salary.service');
    const salaryRecord = await getSalaryRecord(employeeId, selectedMonth, selectedYear);

    sendSuccess(res, { attendanceSummary, salaryRecord }, 'Employee statistics retrieved');
  } catch (error) {
    sendSuccess(res, { attendanceSummary, salaryRecord: null }, 'Employee statistics retrieved');
  }
});