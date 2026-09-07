import { APP_SHUTDOWN_TIMEOUT } from '~/config';
import { startServer, stopServer } from '~/platform/fastify';
import { setupShutdownHandlers } from '~/utilities/gracefulShutdown';
import { logError } from '~/utilities/logger';

async function stopApp(): Promise<void> {
  const server = await serverPromise;
  await stopServer(server);
}

setupShutdownHandlers({
  shutdownTimeoutMs: APP_SHUTDOWN_TIMEOUT,
  stopApp,
});

const serverPromise = startServer();

serverPromise.catch((error: unknown) => {
  logError('[app] failed to start application', error);
  process.exitCode = 1;
});
