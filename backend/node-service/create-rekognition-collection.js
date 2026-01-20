import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '.env');
dotenv.config({ path: envPath });

console.log('\n=== AWS CREDENTIALS DEBUG ===\n');
console.log(`AWS_REGION: ${process.env.AWS_REGION}`);
console.log(`AWS_ACCESS_KEY_ID: ${process.env.AWS_ACCESS_KEY_ID}`);
console.log(`AWS_SECRET_ACCESS_KEY: ${process.env.AWS_SECRET_ACCESS_KEY}`);

// Check for whitespace issues
const region = process.env.AWS_REGION?.trim();
const accessKey = process.env.AWS_ACCESS_KEY_ID?.trim();
const secretKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();

console.log('\n=== TRIMMED VALUES ===\n');
console.log(`Region length: ${region?.length}`);
console.log(`Access Key length: ${accessKey?.length}`);
console.log(`Secret Key length: ${secretKey?.length}`);

if (!region || !accessKey || !secretKey) {
  console.log('\n❌ Missing credentials!');
} else {
  console.log('\n✅ All credentials present');
}