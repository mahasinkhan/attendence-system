import { Router } from 'express';
import authRoutes from './auth.routes';
import employeeRoutes from './employee.routes';
import attendanceRoutes from './attendance.routes';
import salaryRoutes from './salary.routes';
import adminRoutes from './admin.routes';
import reportRoutes from './report.routes';
import faceRoutes from './face.routes';

const router = Router();

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/salary', salaryRoutes);
router.use('/admin', adminRoutes);
router.use('/reports', reportRoutes);
router.use('/face', faceRoutes);

export default router;