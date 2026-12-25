import dotenv from 'dotenv';
import connectSqlite, { disconnectSqlite } from '../config/sqlite.js';
import HomeCMS, { getDefaultHomeCMS } from '../models/HomeCMS.js';

dotenv.config();

const run = async () => {
  connectSqlite();

  const existing = await HomeCMS.findOne();
  if (existing) {
    console.log('HomeCMS document already exists. Skipping seed.');
    process.exit(0);
  }

  await HomeCMS.create(getDefaultHomeCMS());
  console.log('HomeCMS seeded successfully.');
  process.exit(0);
};

run().catch((err) => {
  console.error('Failed to initialize HomeCMS:', err.message);
  process.exit(1);
});
