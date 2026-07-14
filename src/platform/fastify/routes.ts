import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';

import { APP_NAME } from '~/config';

async function homeRoute(_request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> {
  return reply.ok({
    data: {
      service: APP_NAME,
    },
    message: 'starter backend is running',
  });
}

async function healthRoute(_request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> {
  return reply.ok({
    data: {
      service: APP_NAME,
      status: 'up',
    },
    message: 'healthy',
  });
}

async function readyRoute(_request: FastifyRequest, reply: FastifyReply): Promise<FastifyReply> {
  return reply.ok({
    data: {
      ready: true,
      service: APP_NAME,
    },
    message: 'ready',
  });
}

const registerRootRoutes: FastifyPluginAsync = async (server) => {
  server.get('/', homeRoute);
  server.get('/health', healthRoute);
  server.get('/ready', readyRoute);
};

export const registerRoutes: FastifyPluginAsync = async (server) => {
  server.setNotFoundHandler(async (request, reply) => {
    return reply.error({
      code: 'NOT_FOUND',
      details: { requestId: request.id },
      message: 'Route not found',
      statusCode: 404,
    });
  });

  await server.register(registerRootRoutes);
};
