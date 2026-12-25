import './loadEnv.js';

import {
  getMissingEmailVars,
  isEmailConfigured,
  logEmailEnvironment,
} from './brevo.js';
import { BACKEND_ENV_PATH } from './loadEnv.js';

const maskValue = (value) => {
  if (!value) return 'MISSING';
  return 'set';
};

export const logStartupEnvironment = () => {
  console.log('[Env] Loading configuration...');
  console.log(`[Env] .env path=${BACKEND_ENV_PATH}`);
  console.log(`[Env] NODE_ENV=${process.env.NODE_ENV || 'development'}`);
  console.log(`[Env] PORT=${process.env.PORT || '(not set, default 5000)'}`);
  console.log(`[Env] SQLITE_DB_PATH=${process.env.SQLITE_DB_PATH || process.env.DATABASE_PATH || '(default: backend/data/supermarket.db)'}`);
  console.log(`[Env] JWT_SECRET=${maskValue(process.env.JWT_SECRET)}`);
  console.log(`[Env] CORS_ORIGINS=${process.env.CORS_ORIGINS ? 'set' : 'using defaults'}`);
  console.log(`[Env] FRONTEND_URL=${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  console.log(`[Env] Brevo Email API configured=${isEmailConfigured()}`);
  if (!isEmailConfigured()) {
    console.log(`[Env] Brevo missing=${getMissingEmailVars().join(', ')}`);
  }
  logEmailEnvironment();
};

export const getRequiredEnv = (key) => {
  const value = process.env[key];
  if (!value || !String(value).trim()) {
    throw new Error(`${key} is not configured`);
  }
  return String(value).trim();
};

export default { logStartupEnvironment, getRequiredEnv };
