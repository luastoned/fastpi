import { startServer, stopServer } from '~/platform/fastify';
import { setupGlobalErrorHandlers } from '~/utilities/errorHandler';
import { setupGracefulShutdown } from '~/utilities/gracefulShutdown';
import { logError } from '~/utilities/logger';

async function startApp(): Promise<void> {
  await startServer();
}

async function stopApp(): Promise<void> {
  await stopServer().catch((error: unknown) => {
    logError('[app] stopServer error', error);
  });
}

setupGlobalErrorHandlers(stopApp);
setupGracefulShutdown(stopApp);

startApp().catch((error: unknown) => {
  logError('[app] failed to start application', error);
  process.exitCode = 1;
});
