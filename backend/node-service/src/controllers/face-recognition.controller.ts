import { Response } from 'express';
import { AuthRequest } from '../types/common.types';
import { sendSuccess, sendError } from '../utils/response-formatter.util';
import { asyncHandler, AppError } from '../middlewares/error-handler.middleware';
import { HTTP_STATUS } from '../constants/status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { uploadBase64ToS3 } from '../services/s3.service';
import { updateFaceImage } from '../services/employee.service';
import axios from 'axios';
import { config } from '../config/env.config';

/**
 * Register Face Image
 */
export const registerFace = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId, faceImage } = req.body;

  if (!employeeId || !faceImage) {
    throw new AppError('Employee ID and face image are required', HTTP_STATUS.BAD_REQUEST);
  }

  try {
    // Upload face image to S3
    const { url, key } = await uploadBase64ToS3(faceImage, employeeId);

    // Register face with Python service
    const response = await axios.post(`${config.PYTHON_SERVICE_URL}/register-face`, {
      employeeId,
      faceImage,
      faceImageUrl: url,
    });

    const { faceEncodingId } = response.data;

    // Update employee face image details
    await updateFaceImage(employeeId, url, key, faceEncodingId);

    sendSuccess(res, { faceImageUrl: url }, MESSAGES.EMPLOYEE.FACE_REGISTERED);
  } catch (error: any) {
    if (error.response) {
      throw new AppError(
        error.response.data.message || 'Face registration failed',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    throw new AppError('Face registration service unavailable', HTTP_STATUS.SERVICE_UNAVAILABLE);
  }
});

/**
 * Verify Face
 */
export const verifyFace = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId, faceImage } = req.body;

  if (!employeeId || !faceImage) {
    throw new AppError('Employee ID and face image are required', HTTP_STATUS.BAD_REQUEST);
  }

  try {
    // Verify face with Python service
    const response = await axios.post(`${config.PYTHON_SERVICE_URL}/verify-face`, {
      employeeId,
      faceImage,
    });

    const { verified, confidence, message } = response.data;

    sendSuccess(
      res,
      {
        verified,
        confidence,
        message,
      },
      verified ? 'Face verified successfully' : 'Face verification failed'
    );
  } catch (error: any) {
    if (error.response) {
      throw new AppError(
        error.response.data.message || 'Face verification failed',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    throw new AppError('Face verification service unavailable', HTTP_STATUS.SERVICE_UNAVAILABLE);
  }
});

/**
 * Delete Face Registration
 */
export const deleteFaceRegistration = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { employeeId } = req.params;

  try {
    // Delete from Python service
    await axios.delete(`${config.PYTHON_SERVICE_URL}/delete-face/${employeeId}`);

    // Update employee record
    await updateFaceImage(employeeId, '', '', '');

    sendSuccess(res, null, 'Face registration deleted successfully');
  } catch (error: any) {
    if (error.response) {
      throw new AppError(
        error.response.data.message || 'Failed to delete face registration',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    throw new AppError('Face service unavailable', HTTP_STATUS.SERVICE_UNAVAILABLE);
  }
});

/**
 * Check Face Registration Status
 */
export const checkFaceRegistrationStatus = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { employeeId } = req.params;

    const { getEmployeeByEmployeeId } = await import('../services/employee.service');
    const employee = await getEmployeeByEmployeeId(employeeId);

    const isRegistered = !!employee.faceImageUrl && employee.isVerified;

    sendSuccess(
      res,
      {
        isRegistered,
        faceImageUrl: employee.faceImageUrl,
      },
      'Face registration status retrieved'
    );
  }
);