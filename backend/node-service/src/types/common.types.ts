import { Request } from 'express';

// API Response Type
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: ValidationError[];
  timestamp: string;
}

// Validation Error Type
export interface ValidationError {
  field: string;
  message: string;
}

// Pagination Type
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Location Type
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

// Date Range Type
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

// File Upload Type
export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer?: Buffer;
}

// JWT Payload Type
export interface JWTPayload {
  id: string;
  email: string;
  role: string;
  employeeId?: string;
}

// Request with User
export interface AuthRequest extends Request {
  user?: JWTPayload;
  file?: UploadedFile;
  files?: UploadedFile[];
}

// Query Filters
export interface QueryFilters {
  [key: string]: any;
}