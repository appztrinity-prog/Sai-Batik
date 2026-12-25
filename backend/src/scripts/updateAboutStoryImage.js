import dotenv from 'dotenv';
import connectSqlite, { disconnectSqlite } from '../config/sqlite.js';
import AboutUsCMS from '../models/AboutCMS.js';

dotenv.config();

const NEW_IMG = '/images/premium_supermarket_hero.png';

const run = async () => {
  connectSqlite();

  const res = await AboutUsCMS.updateMany(
    {},
    { $set: { 'storySection.image': NEW_IMG } }
  );
  console.log(`Updated ${res.modifiedCount} document(s) in aboutus`);

  const doc = await AboutUsCMS.findOne({});
  console.log('Current story image:', doc?.storySection?.image || '(none)');

  disconnectSqlite();
};

run().catch((err) => {
  console.error(err);
  try {
    disconnectSqlite();
  } catch {
    // ignore
  }
  process.exit(1);
});
