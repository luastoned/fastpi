import sensible from '@fastify/sensible';
import fastify from 'fastify';
import type { FastifyInstance, FastifyReply, FastifyRequest, FastifyServerOptions } from 'fastify';

import { APP_HOST, APP_PORT } from '~/config';
import { appLogger, logError, logInfo } from '~/utilities/logger';

import { responseEnvelopePlugin } from './plugins/core/responseEnvelope';
import { responseTimePlugin } from './plugins/core/responseTime';
import { registerRoutes } from './routes';

const serverOptions: FastifyServerOptions = {
  bodyLimit: 1024 * 1024 * 16,
  loggerInstance: appLogger,
  requestIdHeader: 'x-request-id',
  routerOptions: {
    ignoreTrailingSlash: true,
    maxParamLength: 1024,
  },
};

function getErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string') {
    return error.code;
  }

  return 'INTERNAL_ERROR';
}

function getErrorStatusCode(error: unknown): number {
  if (typeof error === 'object' && error !== null && 'statusCode' in error && typeof error.statusCode === 'number') {
    return error.statusCode;
  }

  return 500;
}

export function buildServer(): FastifyInstance {
  const instance = fastify(serverOptions);

  instance.register(sensible);
  instance.register(responseEnvelopePlugin);
  instance.register(responseTimePlugin);
  instance.register(registerRoutes);

  instance.setErrorHandler((error, request, reply) => {
    const statusCode = getErrorStatusCode(error);
    const isServerError = statusCode >= 500;
    const errorCode = isServerError ? 'INTERNAL_ERROR' : getErrorCode(error);
    const message = !isServerError && error instanceof Error ? error.message : 'Internal Server Error';

    request.log.error(
      {
        err: error,
        method: request.method,
        requestId: request.id,
        statusCode,
        url: request.url,
      },
      '[fastify] request error',
    );

    return reply.error({
      code: errorCode,
      details: { requestId: request.id },
      message,
      statusCode,
    });
  });

  instance.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    reply.header('x-request-id', request.id);
  });

  return instance;
}

export async function startServer(): Promise<FastifyInstance> {
  const instance = buildServer();

  try {
    await instance.listen({ host: APP_HOST, port: APP_PORT });
    return instance;
  } catch (error) {
    await instance.close().catch((closeError: unknown) => {
      logError('[fastify] failed to close server after startup error', closeError);
    });
    throw error;
  }
}

export async function stopServer(server: FastifyInstance): Promise<void> {
  await server.close();
  logInfo('[fastify] server closed');
}
