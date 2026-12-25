import '../config/loadEnv.js';
import connectSqlite, { disconnectSqlite, getSqlitePath } from '../config/sqlite.js';

const testConnection = () => {
  try {
    const db = connectSqlite();
    const row = db.prepare('SELECT sqlite_version() AS version').get();
    console.log(`SQLite connection check passed. Version: ${row.version}, Path: ${getSqlitePath()}`);
    disconnectSqlite();
    process.exit(0);
  } catch (error) {
    console.error(`SQLite connection check failed: ${error.message}`);
    process.exit(1);
  }
};

testConnection();
