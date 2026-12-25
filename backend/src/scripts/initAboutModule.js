import dotenv from 'dotenv';
import connectSqlite, { disconnectSqlite } from '../config/sqlite.js';
import { migrateFromLegacyIfNeeded } from '../services/aboutModuleService.js';

dotenv.config();

const run = async () => {
  connectSqlite();
  await migrateFromLegacyIfNeeded();
  console.log('About module collections initialized / migrated.');
  disconnectSqlite();
};

run().catch(async (err) => {
  console.error(err);
  try {
    disconnectSqlite();
  } catch {
    // ignore
  }
  process.exit(1);
});
