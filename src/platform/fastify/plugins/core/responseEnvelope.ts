import type { FastifyInstance, FastifyPluginOptions, FastifyReply } from 'fastify';
import makePlugin from 'fastify-plugin';

export interface ErrorEnvelope<TDetails = unknown> {
  error: {
    code: string;
    details?: TDetails;
    message: string;
  };
  statusCode: number;
  success: false;
}

export interface SuccessEnvelope<TData = unknown, TMeta = unknown> {
  data: TData;
  message: string;
  meta?: TMeta;
  statusCode: number;
  success: true;
}

declare module 'fastify' {
  interface FastifyReply {
    error<TDetails = unknown>(params: { code: string; details?: TDetails; message: string; statusCode: number }): FastifyReply;
    ok<TData, TMeta = unknown>(params: { data: TData; message: string; meta?: TMeta }): FastifyReply;
    success<TData, TMeta = unknown>(params: { data: TData; message: string; meta?: TMeta; statusCode?: number }): FastifyReply;
  }
}

function buildSuccessEnvelope<TData, TMeta = unknown>(params: {
  data: TData;
  message: string;
  meta?: TMeta;
  statusCode?: number;
}): SuccessEnvelope<TData, TMeta> {
  const { data, message, meta, statusCode = 200 } = params;

  return {
    data,
    ...(meta !== undefined ? { meta } : {}),
    message,
    statusCode,
    success: true,
  };
}

function buildErrorEnvelope<TDetails = unknown>(params: { code: string; details?: TDetails; message: string; statusCode: number }): ErrorEnvelope<TDetails> {
  const { code, details, message, statusCode } = params;

  return {
    error: {
      code,
      ...(details !== undefined ? { details } : {}),
      message,
    },
    statusCode,
    success: false,
  };
}

function sendSuccessEnvelope<TData, TMeta = unknown>(
  reply: FastifyReply,
  params: {
    data: TData;
    message: string;
    meta?: TMeta;
    statusCode?: number;
  },
): FastifyReply {
  const envelope = buildSuccessEnvelope(params);

  return reply.code(envelope.statusCode).send(envelope);
}

function sendErrorEnvelope<TDetails = unknown>(
  reply: FastifyReply,
  params: {
    code: string;
    details?: TDetails;
    message: string;
    statusCode: number;
  },
): FastifyReply {
  const envelope = buildErrorEnvelope(params);

  return reply.code(envelope.statusCode).send(envelope);
}

export const responseEnvelopePlugin = makePlugin(
  async (server: FastifyInstance, _options: FastifyPluginOptions = {}) => {
    server.decorateReply(
      'error',
      function error<TDetails = unknown>(
        this: FastifyReply,
        params: {
          code: string;
          details?: TDetails;
          message: string;
          statusCode: number;
        },
      ): FastifyReply {
        return sendErrorEnvelope(this, params);
      },
    );

    server.decorateReply(
      'success',
      function success<TData, TMeta = unknown>(
        this: FastifyReply,
        params: {
          data: TData;
          message: string;
          meta?: TMeta;
          statusCode?: number;
        },
      ): FastifyReply {
        return sendSuccessEnvelope(this, params);
      },
    );

    server.decorateReply(
      'ok',
      function ok<TData, TMeta = unknown>(
        this: FastifyReply,
        params: {
          data: TData;
          message: string;
          meta?: TMeta;
        },
      ): FastifyReply {
        return sendSuccessEnvelope(this, params);
      },
    );
  },
  { name: 'responseEnvelope' },
);
