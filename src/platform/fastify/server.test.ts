import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildServer } from './index';

test('system routes preserve their envelopes, request IDs, and timing headers', async (t) => {
  const server = buildServer();
  t.after(() => server.close());

  const cases = [
    { url: '/', data: { service: 'fastpi' }, message: 'starter backend is running' },
    { url: '/health', data: { service: 'fastpi', status: 'up' }, message: 'healthy' },
    { url: '/ready', data: { service: 'fastpi', ready: true }, message: 'ready' },
  ];

  for (const { url, data, message } of cases) {
    const response = await server.inject({ url, headers: { 'x-request-id': 'contract-test' } });
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { data, message, statusCode: 200, success: true });
    assert.equal(response.headers['x-request-id'], 'contract-test');
    assert.match(String(response.headers['x-response-time']), /^\d+\.\d{3}$/);
    assert.match(String(response.headers['x-elapsed-time']), /^\d+\.\d{3}$/);
  }

  const trailingSlash = await server.inject('/health/');
  assert.equal(trailingSlash.statusCode, 200);
  const head = await server.inject({ method: 'HEAD', url: '/health' });
  assert.equal(head.statusCode, 200);
  assert.equal(head.body, '');
});

test('missing routes use the shared error contract', async (t) => {
  const server = buildServer();
  t.after(() => server.close());

  const response = await server.inject({ url: '/missing', headers: { 'x-request-id': 'missing-test' } });
  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.json(), {
    error: { code: 'NOT_FOUND', details: { requestId: 'missing-test' }, message: 'Route not found' },
    statusCode: 404,
    success: false,
  });
});

test('registered capabilities inherit reply helpers and error handling', async (t) => {
  const server = buildServer();
  t.after(() => server.close());

  server.register(
    async (scope) => {
      scope.get('/created', async (_request, reply) => {
        return reply.success({ data: { id: '1' }, message: 'created', meta: { version: 1 }, statusCode: 201 });
      });
      scope.get('/rejected', async () => {
        throw Object.assign(new Error('Invalid selection'), { code: 'INVALID_SELECTION', statusCode: 422 });
      });
      scope.get('/failed', async () => {
        throw Object.assign(new Error('private provider details'), { code: 'PROVIDER_FAILURE', statusCode: 503 });
      });
    },
    { prefix: '/capability' },
  );

  const created = await server.inject('/capability/created');
  assert.equal(created.statusCode, 201);
  assert.deepEqual(created.json(), {
    data: { id: '1' },
    message: 'created',
    meta: { version: 1 },
    statusCode: 201,
    success: true,
  });

  for (const [url, statusCode, code, message] of [
    ['/capability/rejected', 422, 'INVALID_SELECTION', 'Invalid selection'],
    ['/capability/failed', 503, 'INTERNAL_ERROR', 'Internal Server Error'],
  ] as const) {
    const response = await server.inject({ url, headers: { 'x-request-id': 'error-test' } });
    assert.equal(response.statusCode, statusCode);
    assert.deepEqual(response.json(), {
      error: { code, details: { requestId: 'error-test' }, message },
      statusCode,
      success: false,
    });
  }
});

test('schema and JSON parsing failures use the error envelope', async (t) => {
  const server = buildServer();
  t.after(() => server.close());
  server.post(
    '/validated',
    {
      schema: { body: { type: 'object', required: ['name'], properties: { name: { type: 'string' } } } },
    },
    async (_request, reply) => reply.ok({ data: null, message: 'accepted' }),
  );

  for (const payload of ['{}', '{']) {
    const response = await server.inject({
      method: 'POST',
      url: '/validated',
      headers: { 'content-type': 'application/json' },
      payload,
    });
    assert.equal(response.statusCode, 400);
    const body = response.json<{ success: boolean; statusCode: number; error: { code: string; details: { requestId: string } } }>();
    assert.equal(body.success, false);
    assert.equal(body.statusCode, 400);
    assert.equal(body.error.details.requestId, response.headers['x-request-id']);
    assert.ok(body.error.code.startsWith('FST_ERR_'));
  }
});

test('servers have isolated plugin state and close owned resources once', async () => {
  const first = buildServer();
  const second = buildServer();
  let closed = 0;
  first.register(async (scope) => {
    scope.get('/local', async (_request, reply) => reply.ok({ data: null, message: 'local' }));
    scope.addHook('onClose', async () => {
      closed += 1;
    });
  });

  try {
    assert.equal(first.server.listening, false);
    assert.equal((await first.inject('/local')).statusCode, 200);
    assert.equal((await second.inject('/local')).statusCode, 404);
  } finally {
    await first.close();
    await second.close();
  }

  await first.close();
  assert.equal(closed, 1);
});
