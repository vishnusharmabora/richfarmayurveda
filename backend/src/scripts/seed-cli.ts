import { connectDatabase, disconnectDatabase } from '../config/database';
import { seedDatabase } from './seed';

connectDatabase()
  .then(() => seedDatabase())
  .then(() => disconnectDatabase())
  .then(() => {
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
