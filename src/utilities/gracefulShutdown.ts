import { APP_SHUTDOWN_TIMEOUT } from '~/config';

import { logError, logInfo } from './logger';

export type StopApp = () => Promise<void>;

export function setupGracefulShutdown(stopApp: StopApp): void {
  let shutdownStarted = false;

  const handleSignal = (signal: NodeJS.Signals) => async (): Promise<void> => {
    if (shutdownStarted) {
      return;
    }

    shutdownStarted = true;
    logInfo(`[process] received ${signal}, shutting down`);

    const timeout = setTimeout(() => {
      logError(`[process] shutdown timed out after ${APP_SHUTDOWN_TIMEOUT}ms`);
      process.exit(1);
    }, APP_SHUTDOWN_TIMEOUT);

    timeout.unref();

    try {
      await stopApp();
      process.exit(0);
    } catch (error) {
      logError('[process] graceful shutdown failed', error);
      process.exit(1);
    }
  };

  process.once('SIGINT', handleSignal('SIGINT'));
  process.once('SIGTERM', handleSignal('SIGTERM'));
}
