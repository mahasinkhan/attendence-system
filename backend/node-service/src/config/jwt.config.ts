import { config } from './env.config';

export const jwtConfig = {
  secret: config.JWT_SECRET,
  refreshSecret: config.JWT_REFRESH_SECRET,
  expiresIn: config.JWT_EXPIRE,
  refreshExpiresIn: config.JWT_REFRESH_EXPIRE,
  issuer: 'employee-attendance-system',
  audience: 'employee-attendance-api',
};

export default jwtConfig;