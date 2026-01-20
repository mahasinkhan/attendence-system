import { config } from '../config/env.config';

enum LogLevel {
  ERROR = 'ERROR',
  WARN = 'WARN',
  INFO = 'INFO',
  DEBUG = 'DEBUG',
}

class Logger {
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private log(level: LogLevel, message: string, meta?: any): void {
    const timestamp = this.getTimestamp();
    const logMessage = `[${timestamp}] [${level}] ${message}`;

    switch (level) {
      case LogLevel.ERROR:
        console.error(logMessage, meta || '');
        break;
      case LogLevel.WARN:
        console.warn(logMessage, meta || '');
        break;
      case LogLevel.INFO:
        console.info(logMessage, meta || '');
        break;
      case LogLevel.DEBUG:
        if (config.NODE_ENV === 'development') {
          console.log(logMessage, meta || '');
        }
        break;
    }
  }

  error(message: string, meta?: any): void {
    this.log(LogLevel.ERROR, message, meta);
  }

  warn(message: string, meta?: any): void {
    this.log(LogLevel.WARN, message, meta);
  }

  info(message: string, meta?: any): void {
    this.log(LogLevel.INFO, message, meta);
  }

  debug(message: string, meta?: any): void {
    this.log(LogLevel.DEBUG, message, meta);
  }

  // Request logging
  logRequest(method: string, path: string, ip: string): void {
    this.info(`${method} ${path} - IP: ${ip}`);
  }

  // Response logging
  logResponse(method: string, path: string, statusCode: number, duration: number): void {
    const level = statusCode >= 400 ? LogLevel.ERROR : LogLevel.INFO;
    this.log(level, `${method} ${path} - ${statusCode} - ${duration}ms`);
  }
}

export const logger = new Logger();
export default logger;