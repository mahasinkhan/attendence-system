import mongoose, { Schema, Document } from 'mongoose';

// Attendance Log Interface
export interface IAttendanceLog extends Document {
  employeeId: string;
  employeeName: string;
  date: Date;
  loginTime?: Date;
  logoutTime?: Date;
  workingHours: number;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE' | 'HOLIDAY';
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  faceVerificationStatus: boolean;
  locationVerificationStatus: boolean;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Attendance Log Schema
const AttendanceLogSchema: Schema = new Schema(
  {
    employeeId: {
      type: String,
      required: true,
      index: true,
    },
    employeeName: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    loginTime: {
      type: Date,
      default: null,
    },
    logoutTime: {
      type: Date,
      default: null,
    },
    workingHours: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE', 'HOLIDAY'],
      default: 'ABSENT',
    },
    location: {
      latitude: Number,
      longitude: Number,
      address: String,
    },
    faceVerificationStatus: {
      type: Boolean,
      default: false,
    },
    locationVerificationStatus: {
      type: Boolean,
      default: false,
    },
    remarks: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound Index for faster queries
AttendanceLogSchema.index({ employeeId: 1, date: 1 });
AttendanceLogSchema.index({ date: 1, status: 1 });

export default mongoose.model<IAttendanceLog>('AttendanceLog', AttendanceLogSchema);