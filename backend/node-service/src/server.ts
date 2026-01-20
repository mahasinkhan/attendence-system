import app from './app';
import { config } from './config/env.config';
import { connectDatabases, disconnectDatabases } from './config/database.config';
import { logger } from './utils/logger.util';
import { initializeScheduler } from './jobs/scheduler';

const PORT = config.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
    // Connect to databases
    await connectDatabases();

    // Initialize scheduled jobs
    initializeScheduler();

    // Start Express server
    const server = app.listen(PORT, () => {
      logger.info(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Employee Attendance & Salary Management System      ║
║                                                           ║
║   Server running on: http://localhost:${PORT}              ║
║   Environment: ${config.NODE_ENV.toUpperCase().padEnd(15)} ║
║   API Version: v1                                         ║
║                                                           ║
║   📊 PostgreSQL: Connected                                ║
║   📊 MongoDB: Connected                                   ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      logger.info('Received shutdown signal. Closing server gracefully...');

      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          await disconnectDatabases();
          logger.info('Database connections closed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force close after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      gracefulShutdown();
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown();
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();