import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import makePlugin from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyRequest {
    responseTimeStartNs?: bigint;
  }
}

export const responseTimePlugin = makePlugin(
  async (server: FastifyInstance, _options: FastifyPluginOptions = {}) => {
    server.decorateRequest('responseTimeStartNs');

    server.addHook('onRequest', async (request) => {
      request.responseTimeStartNs = process.hrtime.bigint();
    });

    server.addHook('onSend', async (request, reply, payload) => {
      if (request.responseTimeStartNs === undefined) {
        return payload;
      }

      const durationNs = process.hrtime.bigint() - request.responseTimeStartNs;
      const durationMs = (Number(durationNs) / 1e6).toFixed(3);

      reply.header('X-Elapsed-Time', reply.elapsedTime.toFixed(3));
      reply.header('X-Response-Time', durationMs);

      return payload;
    });
  },
  { name: 'responseTime' },
);
