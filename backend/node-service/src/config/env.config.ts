import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Create __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

interface EnvConfig {
  // Server
  NODE_ENV: string;
  PORT: number;
  API_VERSION: string;

  // Databases
  DATABASE_URL: string;
  MONGODB_URI: string;

  // JWT
  JWT_SECRET: string;
  JWT_EXPIRE: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRE: string;

  // AWS
  AWS_REGION: string;
  AWS_ACCESS_KEY_ID: string;
  AWS_SECRET_ACCESS_KEY: string;
  AWS_S3_BUCKET_NAME: string;
  AWS_S3_FACE_FOLDER: string;
  AWS_REKOGNITION_COLLECTION_ID: string;

  // Python Service
  PYTHON_SERVICE_URL: string;

  // Email
  EMAIL_HOST: string;
  EMAIL_PORT: number;
  EMAIL_USER: string;
  EMAIL_PASSWORD: string;
  EMAIL_FROM: string;

  // Geo-Fencing
  OFFICE_LATITUDE: number;
  OFFICE_LONGITUDE: number;
  OFFICE_RADIUS_METERS: number;

  // Salary
  DEFAULT_PER_DAY_SALARY: number;
  DEFAULT_WORKING_HOURS: number;
  HALF_DAY_HOURS: number;

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;

  // File Upload
  MAX_FILE_SIZE_MB: number;
  ALLOWED_IMAGE_TYPES: string;

  // CORS
  CORS_ORIGIN: string;

  // Logging
  LOG_LEVEL: string;
}

const getEnvVariable = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

const getEnvNumber = (key: string, defaultValue?: number): number => {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value ? parseInt(value, 10) : defaultValue!;
};

const getEnvFloat = (key: string, defaultValue?: number): number => {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value ? parseFloat(value) : defaultValue!;
};

export const config: EnvConfig = {
  // Server
  NODE_ENV: getEnvVariable('NODE_ENV', 'development'),
  PORT: getEnvNumber('PORT', 5000),
  API_VERSION: getEnvVariable('API_VERSION', 'v1'),

  // Databases
  DATABASE_URL: getEnvVariable('DATABASE_URL'),
  MONGODB_URI: getEnvVariable('MONGODB_URI'),

  // JWT
  JWT_SECRET: getEnvVariable('JWT_SECRET'),
  JWT_EXPIRE: getEnvVariable('JWT_EXPIRE', '7d'),
  JWT_REFRESH_SECRET: getEnvVariable('JWT_REFRESH_SECRET'),
  JWT_REFRESH_EXPIRE: getEnvVariable('JWT_REFRESH_EXPIRE', '30d'),

  // AWS
  AWS_REGION: getEnvVariable('AWS_REGION', 'us-east-1'),
  AWS_ACCESS_KEY_ID: getEnvVariable('AWS_ACCESS_KEY_ID'),
  AWS_SECRET_ACCESS_KEY: getEnvVariable('AWS_SECRET_ACCESS_KEY'),
  AWS_S3_BUCKET_NAME: getEnvVariable('AWS_S3_BUCKET_NAME'),
  AWS_S3_FACE_FOLDER: getEnvVariable('AWS_S3_FACE_FOLDER', 'faces'),
  AWS_REKOGNITION_COLLECTION_ID: getEnvVariable('AWS_REKOGNITION_COLLECTION_ID'),

  // Python Service
  PYTHON_SERVICE_URL: getEnvVariable('PYTHON_SERVICE_URL', 'http://localhost:8000'),

  // Email
  EMAIL_HOST: getEnvVariable('EMAIL_HOST'),
  EMAIL_PORT: getEnvNumber('EMAIL_PORT', 587),
  EMAIL_USER: getEnvVariable('EMAIL_USER'),
  EMAIL_PASSWORD: getEnvVariable('EMAIL_PASSWORD'),
  EMAIL_FROM: getEnvVariable('EMAIL_FROM'),

  // Geo-Fencing
  OFFICE_LATITUDE: getEnvFloat('OFFICE_LATITUDE'),
  OFFICE_LONGITUDE: getEnvFloat('OFFICE_LONGITUDE'),
  OFFICE_RADIUS_METERS: getEnvFloat('OFFICE_RADIUS_METERS', 200),

  // Salary
  DEFAULT_PER_DAY_SALARY: getEnvFloat('DEFAULT_PER_DAY_SALARY', 500),
  DEFAULT_WORKING_HOURS: getEnvFloat('DEFAULT_WORKING_HOURS', 9),
  HALF_DAY_HOURS: getEnvFloat('HALF_DAY_HOURS', 4.5),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: getEnvNumber('RATE_LIMIT_WINDOW_MS', 900000),
  RATE_LIMIT_MAX_REQUESTS: getEnvNumber('RATE_LIMIT_MAX_REQUESTS', 100),

  // File Upload
  MAX_FILE_SIZE_MB: getEnvNumber('MAX_FILE_SIZE_MB', 5),
  ALLOWED_IMAGE_TYPES: getEnvVariable('ALLOWED_IMAGE_TYPES', 'image/jpeg,image/jpg,image/png'),

  // CORS
  CORS_ORIGIN: getEnvVariable('CORS_ORIGIN', 'http://localhost:5173'),

  // Logging
  LOG_LEVEL: getEnvVariable('LOG_LEVEL', 'debug'),
};

export default config;