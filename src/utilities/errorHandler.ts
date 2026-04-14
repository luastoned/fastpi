import { logError } from './logger';
import type { StopApp } from './gracefulShutdown';

export function setupGlobalErrorHandlers(stopApp: StopApp): void {
  let shuttingDown = false;

  function shutdown(label: string, reason: unknown, exitCode: number, force: boolean): void {
    if (shuttingDown) return;
    shuttingDown = true;
    logError(`[process] ${label}`, reason);
    process.exitCode = exitCode;
    void stopApp().finally(() => {
      if (force) process.exit(exitCode);
    });
  }

  process.on('uncaughtException', (error) => {
    // Engine state may be corrupted — force exit after stopApp attempt
    shutdown('uncaughtException', error, 1, true);
  });

  process.on('unhandledRejection', (reason) => {
    // Heap is intact — rely on exitCode + stopApp completing normally
    shutdown('unhandledRejection', reason, 1, false);
  });
}
