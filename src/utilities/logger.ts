import pino, { type LoggerOptions } from 'pino';
import { isError } from 'std-kit';

import { APP_ENVIRONMENT, APP_LOG_LEVEL } from '~/config';

function createLoggerOptions(): LoggerOptions {
  return {
    enabled: APP_ENVIRONMENT !== 'test',
    level: APP_LOG_LEVEL,
    redact: {
      paths: ['req.headers.authorization', 'req.headers.cookie', 'req.headers["x-api-key"]'],
      remove: true,
    },
    ...(APP_ENVIRONMENT === 'development'
      ? {
          transport: {
            options: {
              colorize: true,
              ignore: 'pid,hostname',
              singleLine: true,
              translateTime: 'HH:MM:ss Z',
            },
            target: 'pino-pretty',
          },
        }
      : {}),
  };
}

function toErrorBindings(error: unknown): Record<string, unknown> {
  if (isError(error)) {
    return { err: error };
  }

  return error === undefined ? {} : { error };
}

export const appLogger = pino(createLoggerOptions());

export function logInfo(message: string, context?: unknown): void {
  if (context === undefined) {
    appLogger.info(message);
    return;
  }

  appLogger.info({ context }, message);
}

export function logError(message: string, error?: unknown, context?: unknown): void {
  if (error === undefined && context === undefined) {
    appLogger.error(message);
    return;
  }

  const bindings = {
    ...toErrorBindings(error),
    ...(context === undefined ? {} : { context }),
  };

  appLogger.error(bindings, message);
}
