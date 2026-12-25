import dotenv from 'dotenv';
import connectSqlite, { disconnectSqlite } from '../config/sqlite.js';
import { seedPageBanners } from '../migrations/migratePageBanners.js';

dotenv.config();

const run = async () => {
  connectSqlite();
  await seedPageBanners();
  process.exit(0);
};

run().catch((err) => {
  console.error('Failed to initialize page banners:', err.message);
  process.exit(1);
});
