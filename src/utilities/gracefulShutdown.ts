import { logError, logInfo } from './logger';

export type StopApp = () => Promise<void>;

interface ShutdownHandlersOptions {
  shutdownTimeoutMs: number;
  stopApp: StopApp;
}

interface ShutdownRequest {
  exitCode: number;
  label: string;
  reason?: unknown;
}

export function setupShutdownHandlers(options: ShutdownHandlersOptions): void {
  const { shutdownTimeoutMs, stopApp } = options;
  let shutdownPromise: Promise<void> | null = null;

  async function shutdown(): Promise<void> {
    const timeout = setTimeout(() => {
      logError(`[process] shutdown timed out after ${shutdownTimeoutMs}ms`);
      process.exit(1);
    }, shutdownTimeoutMs);

    try {
      await stopApp();
    } catch (error) {
      logError('[process] shutdown failed', error);
      process.exitCode = 1;
    } finally {
      // Allow natural exit and pending output to drain, but bound any remaining handles.
      timeout.unref();
    }
  }

  function requestShutdown(request: ShutdownRequest): void {
    const { exitCode, label, reason } = request;

    if (exitCode === 0) {
      logInfo(`[process] ${label}, shutting down`);
    } else {
      logError(`[process] ${label}`, reason);
    }

    const currentExitCode = typeof process.exitCode === 'number' ? process.exitCode : 0;
    process.exitCode = Math.max(currentExitCode, exitCode);
    shutdownPromise ??= shutdown();
  }

  process.once('SIGINT', () => {
    requestShutdown({ exitCode: 0, label: 'received SIGINT' });
  });

  process.once('SIGTERM', () => {
    requestShutdown({ exitCode: 0, label: 'received SIGTERM' });
  });

  process.once('uncaughtException', (error) => {
    requestShutdown({ exitCode: 1, label: 'uncaughtException', reason: error });
  });

  process.once('unhandledRejection', (reason) => {
    requestShutdown({ exitCode: 1, label: 'unhandledRejection', reason });
  });
}
