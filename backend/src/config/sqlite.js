import './loadEnv.js';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import { initializeSchema } from './schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Persistent location outside src/ and build/dist directories
const DEFAULT_SQLITE_PATH = path.resolve(__dirname, '../../data/supermarket.db');

let dbInstance = null;

export const getSqlitePath = () => {
  const configured = process.env.SQLITE_DB_PATH || process.env.DATABASE_PATH;
  if (configured && String(configured).trim()) {
    const trimmed = String(configured).trim();
    if (trimmed === ':memory:') {
      throw new Error(
        'In-memory SQLite (:memory:) is not permitted for application persistence. Configure a file path in SQLITE_DB_PATH.'
      );
    }
    return path.isAbsolute(trimmed)
      ? trimmed
      : path.resolve(__dirname, '../..', trimmed);
  }
  return DEFAULT_SQLITE_PATH;
};

export const generateId = () => crypto.randomBytes(12).toString('hex');

export const isValidId = (value) => {
  if (!value) return false;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return /^[a-fA-F0-9]{24}$/.test(trimmed) || /^[a-fA-F0-9-]{36}$/.test(trimmed);
  }
  return false;
};

const registerFunctions = (db) => {
  db.function('REGEXP', { deterministic: true }, (pattern, value) => {
    if (value === null || value === undefined) return 0;
    try {
      const regex = new RegExp(String(pattern), 'i');
      return regex.test(String(value)) ? 1 : 0;
    } catch {
      return 0;
    }
  });
};

export const connectSqlite = () => {
  if (dbInstance && dbInstance.open) {
    return dbInstance;
  }

  const dbPath = getSqlitePath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  console.log(`[SQLite] Opening database at: ${dbPath}`);
  const db = new Database(dbPath);

  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.pragma('synchronous = NORMAL');

  registerFunctions(db);
  initializeSchema(db);

  dbInstance = db;
  console.log('[SQLite] Connection established and schema initialized.');
  return dbInstance;
};

export const getDb = () => {
  if (!dbInstance || !dbInstance.open) {
    return connectSqlite();
  }
  return dbInstance;
};

export const disconnectSqlite = () => {
  if (dbInstance && dbInstance.open) {
    dbInstance.close();
    dbInstance = null;
    console.log('[SQLite] Connection closed.');
  }
};

export const isSqliteConnected = () => Boolean(dbInstance && dbInstance.open);

export const runTransaction = (fn) => {
  const db = getDb();
  const tx = db.transaction(fn);
  return tx();
};

export default connectSqlite;
