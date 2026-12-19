import { Server } from 'http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { assertRuntimeSecrets, env } from './config/env';
import { logger } from './config/logger';
import { seedDatabase } from './scripts/seed';

let server: Server;

async function shutdown(signal: string) {
  logger.info('Shutting down', { signal });
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await disconnectDatabase();
  process.exit(0);
}

async function main() {
  assertRuntimeSecrets();
  await connectDatabase();
  if (env.seedOnBoot) await seedDatabase();
  const app = createApp();
  server = app.listen(env.port, () => {
    logger.info(`API listening on port ${env.port}`);
  });
}

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

main().catch((error) => {
  logger.error('Failed to start API', { message: error instanceof Error ? error.message : String(error) });
  process.exit(1);
});
