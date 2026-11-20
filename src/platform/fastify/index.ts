import sensible from '@fastify/sensible';
import fastify from 'fastify';
import type { FastifyInstance, FastifyReply, FastifyRequest, FastifyServerOptions } from 'fastify';

import { APP_HOST, APP_PORT } from '~/config';
import { appLogger, logError, logInfo } from '~/utilities/logger';

import { registerErrorHandlers } from './errors';
import { responseEnvelopePlugin } from './plugins/responseEnvelope';
import { responseTimePlugin } from './plugins/responseTime';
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

export function buildServer(): FastifyInstance {
  const instance = fastify(serverOptions);
  registerErrorHandlers(instance);

  instance.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    reply.header('x-request-id', request.id);
  });

  instance.register(sensible);
  instance.register(responseEnvelopePlugin);
  instance.register(responseTimePlugin);

  instance.register(registerRoutes);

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
