import type { FastifyInstance } from 'fastify';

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

export function registerErrorHandlers(server: FastifyInstance): void {
  server.setErrorHandler((error, request, reply) => {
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

  server.setNotFoundHandler(async (request, reply) => {
    return reply.error({
      code: 'NOT_FOUND',
      details: { requestId: request.id },
      message: 'Route not found',
      statusCode: 404,
    });
  });
}
