import type { FastifyInstance } from 'fastify';

import { APP_SHUTDOWN_TIMEOUT } from '~/config';
import { startServer, stopServer } from '~/platform/fastify';
import { setupShutdownHandlers } from '~/utilities/gracefulShutdown';
import { logError } from '~/utilities/logger';

let server: FastifyInstance | null = null;

async function startApp(): Promise<void> {
  server = await startServer();
}

async function stopApp(): Promise<void> {
  if (!server) {
    return;
  }

  await stopServer(server);
  server = null;
}

setupShutdownHandlers({
  shutdownTimeoutMs: APP_SHUTDOWN_TIMEOUT,
  stopApp,
});

startApp().catch((error: unknown) => {
  logError('[app] failed to start application', error);
  process.exitCode = 1;
});
