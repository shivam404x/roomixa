import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

async function run() {
  await connectDB();
  const res = await seedDatabase({ force: true });
  console.log('[Seed]', res);
  await disconnectDB();
}

run().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
