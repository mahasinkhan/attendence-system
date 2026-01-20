import { PrismaClient } from '@prisma/client';
import mongoose from 'mongoose';
import { config } from './env.config.js';

// Prisma Client Instance
export const prisma = new PrismaClient({
  log: config.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Connect to PostgreSQL
export const connectPostgreSQL = async (): Promise<void> => {
  try {
    await prisma.$connect();
    console.log('✅ PostgreSQL connected successfully');
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error);
    process.exit(1);
  }
};

// Disconnect PostgreSQL
export const disconnectPostgreSQL = async (): Promise<void> => {
  await prisma.$disconnect();
  console.log('PostgreSQL disconnected');
};

// Connect to MongoDB
export const connectMongoDB = async (): Promise<void> => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('✅ MongoDB connected successfully');

    mongoose.connection.on('error', (error) => {
      console.error('MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Disconnect MongoDB
export const disconnectMongoDB = async (): Promise<void> => {
  await mongoose.connection.close();
  console.log('MongoDB disconnected');
};

// Connect all databases
export const connectDatabases = async (): Promise<void> => {
  await connectPostgreSQL();
  await connectMongoDB();
};

// Disconnect all databases
export const disconnectDatabases = async (): Promise<void> => {
  await disconnectPostgreSQL();
  await disconnectMongoDB();
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await disconnectDatabases();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectDatabases();
  process.exit(0);
});