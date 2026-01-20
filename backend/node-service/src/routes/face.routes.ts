import { Router } from 'express';
import * as faceController from '../controllers/face-recognition.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { adminOnly } from '../middlewares/role.middleware';
import { faceVerificationLimiter } from '../middlewares/rate-limiter.middleware';

const router = Router();

/**
 * @route   POST /api/face/register
 * @desc    Register face image
 * @access  Private (Admin)
 */
router.post('/register', authenticate, adminOnly, faceController.registerFace);

/**
 * @route   POST /api/face/verify
 * @desc    Verify face
 * @access  Public (with rate limiting)
 */
router.post('/verify', faceVerificationLimiter, faceController.verifyFace);

/**
 * @route   DELETE /api/face/:employeeId
 * @desc    Delete face registration
 * @access  Private (Admin)
 */
router.delete('/:employeeId', authenticate, adminOnly, faceController.deleteFaceRegistration);

/**
 * @route   GET /api/face/status/:employeeId
 * @desc    Check face registration status
 * @access  Public
 */
router.get('/status/:employeeId', faceController.checkFaceRegistrationStatus);

export default router;