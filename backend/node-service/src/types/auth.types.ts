// Login Credentials
export interface LoginCredentials {
  employeeId?: string;
  email?: string;
  username?: string;
  password: string;
}

// Auth Response
export interface AuthResponse {
  user: {
    id: string;
    employeeId?: string;
    email: string;
    fullName: string;
    role: string;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

// Token Payload
export interface TokenPayload {
  id: string;
  email: string;
  role: string;
  employeeId?: string;
}

// Refresh Token Request
export interface RefreshTokenRequest {
  refreshToken: string;
}

// Password Change Request
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// Verification Request
export interface VerificationRequest {
  faceImage: string; // Base64
  location: {
    latitude: number;
    longitude: number;
  };
}

// Verification Response
export interface VerificationResponse {
  faceVerified: boolean;
  locationVerified: boolean;
  confidence?: number;
  message: string;
}