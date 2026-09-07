import type { FastifyInstance, FastifyReply } from 'fastify';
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

interface SuccessParams<TData = unknown, TMeta = unknown> {
  data: TData;
  message: string;
  meta?: TMeta;
  statusCode?: number;
}

interface ErrorParams<TDetails = unknown> {
  code: string;
  details?: TDetails;
  message: string;
  statusCode: number;
}

declare module 'fastify' {
  interface FastifyReply {
    error<TDetails = unknown>(params: ErrorParams<TDetails>): FastifyReply;
    ok<TData, TMeta = unknown>(params: Omit<SuccessParams<TData, TMeta>, 'statusCode'>): FastifyReply;
    success<TData, TMeta = unknown>(params: SuccessParams<TData, TMeta>): FastifyReply;
  }
}

function sendSuccess<TData, TMeta = unknown>(this: FastifyReply, params: SuccessParams<TData, TMeta>): FastifyReply {
  const { data, message, meta, statusCode = 200 } = params;
  const envelope: SuccessEnvelope<TData, TMeta> = {
    data,
    ...(meta !== undefined ? { meta } : {}),
    message,
    statusCode,
    success: true,
  };

  return this.code(statusCode).send(envelope);
}

function sendError<TDetails = unknown>(this: FastifyReply, params: ErrorParams<TDetails>): FastifyReply {
  const { code, details, message, statusCode } = params;
  const envelope: ErrorEnvelope<TDetails> = {
    error: {
      code,
      ...(details !== undefined ? { details } : {}),
      message,
    },
    statusCode,
    success: false,
  };

  return this.code(statusCode).send(envelope);
}

export const responseEnvelopePlugin = makePlugin(
  async (server: FastifyInstance) => {
    server.decorateReply('error', sendError);
    server.decorateReply('success', sendSuccess);
    server.decorateReply('ok', sendSuccess);
  },
  { name: 'responseEnvelope', fastify: '5.x' },
);
