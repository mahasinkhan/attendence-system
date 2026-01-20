import AWS from 'aws-sdk';
import { config } from '../config/env.config';
import { logger } from '../utils/logger.util';
import fs from 'fs';
import path from 'path';

// Configure AWS
AWS.config.update({
  region: config.AWS_REGION,
  accessKeyId: config.AWS_ACCESS_KEY_ID,
  secretAccessKey: config.AWS_SECRET_ACCESS_KEY,
});

const s3 = new AWS.S3();

/**
 * Upload file to S3
 */
export const uploadToS3 = async (
  filePath: string,
  key: string,
  contentType: string = 'image/jpeg'
): Promise<{ url: string; key: string }> => {
  try {
    const fileContent = fs.readFileSync(filePath);

    const params: AWS.S3.PutObjectRequest = {
      Bucket: config.AWS_S3_BUCKET_NAME,
      Key: key,
      Body: fileContent,
      ContentType: contentType,
      ACL: 'public-read',
    };

    const result = await s3.upload(params).promise();

    // Delete local file after upload
    fs.unlinkSync(filePath);

    logger.info(`File uploaded to S3: ${result.Location}`);

    return {
      url: result.Location,
      key: result.Key,
    };
  } catch (error: any) {
    logger.error('S3 upload error:', error);
    throw new Error(`Failed to upload file to S3: ${error.message}`);
  }
};

/**
 * Upload buffer to S3
 */
export const uploadBufferToS3 = async (
  buffer: Buffer,
  key: string,
  contentType: string = 'image/jpeg'
): Promise<{ url: string; key: string }> => {
  try {
    const params: AWS.S3.PutObjectRequest = {
      Bucket: config.AWS_S3_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: 'public-read',
    };

    const result = await s3.upload(params).promise();

    logger.info(`Buffer uploaded to S3: ${result.Location}`);

    return {
      url: result.Location,
      key: result.Key,
    };
  } catch (error: any) {
    logger.error('S3 buffer upload error:', error);
    throw new Error(`Failed to upload buffer to S3: ${error.message}`);
  }
};

/**
 * Upload face image to S3
 */
export const uploadFaceImage = async (
  filePath: string,
  employeeId: string
): Promise<{ url: string; key: string }> => {
  const timestamp = Date.now();
  const ext = path.extname(filePath);
  const key = `${config.AWS_S3_FACE_FOLDER}/${employeeId}-${timestamp}${ext}`;

  return uploadToS3(filePath, key, 'image/jpeg');
};

/**
 * Upload base64 image to S3
 */
export const uploadBase64ToS3 = async (
  base64Data: string,
  employeeId: string
): Promise<{ url: string; key: string }> => {
  try {
    // Remove data URI prefix if present
    const base64Image = base64Data.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Image, 'base64');

    const timestamp = Date.now();
    const key = `${config.AWS_S3_FACE_FOLDER}/${employeeId}-${timestamp}.jpg`;

    return uploadBufferToS3(buffer, key, 'image/jpeg');
  } catch (error: any) {
    logger.error('Base64 upload error:', error);
    throw new Error(`Failed to upload base64 image: ${error.message}`);
  }
};

/**
 * Delete file from S3
 */
export const deleteFromS3 = async (key: string): Promise<void> => {
  try {
    const params: AWS.S3.DeleteObjectRequest = {
      Bucket: config.AWS_S3_BUCKET_NAME,
      Key: key,
    };

    await s3.deleteObject(params).promise();

    logger.info(`File deleted from S3: ${key}`);
  } catch (error: any) {
    logger.error('S3 delete error:', error);
    throw new Error(`Failed to delete file from S3: ${error.message}`);
  }
};

/**
 * Get signed URL for temporary access
 */
export const getSignedUrl = (key: string, expiresIn: number = 3600): string => {
  const params = {
    Bucket: config.AWS_S3_BUCKET_NAME,
    Key: key,
    Expires: expiresIn,
  };

  return s3.getSignedUrl('getObject', params);
};

/**
 * Check if file exists in S3
 */
export const fileExistsInS3 = async (key: string): Promise<boolean> => {
  try {
    await s3.headObject({
      Bucket: config.AWS_S3_BUCKET_NAME,
      Key: key,
    }).promise();

    return true;
  } catch (error) {
    return false;
  }
};