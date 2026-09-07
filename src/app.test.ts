import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';

import { build } from 'esbuild';

// Control startup at the adapter boundary while running the real app and shutdown handlers.
const { outputFiles } = await build({
  entryPoints: ['src/app.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  plugins: [
    {
      name: 'controlled-startup',
      setup(builder) {
        builder.onResolve({ filter: /^(~\/(platform\/fastify|utilities\/logger)|\.\/logger)$/ }, (args) => ({
          path: args.path,
          namespace: 'lifecycle-test',
        }));
        builder.onLoad({ filter: /.*/, namespace: 'lifecycle-test' }, (args) => ({
          contents: args.path.endsWith('logger')
            ? `
          export function logInfo(message) { process.send(message); }
          export function logError(message) { process.send(message); }
        `
            : `
          export async function startServer() {
            process.send('starting');
            await new Promise((resolve, reject) => {
              process.once('message', (message) => {
                if (message === 'fail') reject(new Error('startup failed'));
                else resolve();
                if (message === 'fail') setImmediate(() => process.disconnect());
              });
            });
            process.send('started');
            return {};
          }
          export async function stopServer() { process.send('closed'); process.disconnect(); }
        `,
        }));
      },
    },
  ],
});

const appCode = outputFiles[0]?.text;
assert.ok(appCode);

for (const failStartup of [false, true]) {
  test(`shutdown waits for startup ${failStartup ? 'failure' : 'and closes the server'}`, { timeout: 5000 }, async (t) => {
    const child = spawn(process.execPath, ['--input-type=module', '--eval', appCode], {
      env: { ...process.env, APP_SHUTDOWN_TIMEOUT: '2000' },
      stdio: ['ignore', 'ignore', 'pipe', 'ipc'],
    });
    t.after(() => {
      if (child.exitCode === null) child.kill('SIGKILL');
    });

    const messages: unknown[] = [];
    let stderr = '';
    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on('message', (message: unknown) => {
      messages.push(message);
      if (message === 'starting') child.kill('SIGTERM');
      if (message === '[process] received SIGTERM, shutting down') {
        child.send(failStartup ? 'fail' : 'finish', () => {});
      }
    });

    const [code, signal] = await once(child, 'exit');
    assert.equal(signal, null, stderr);
    assert.equal(code, failStartup ? 1 : 0, stderr);
    assert.deepEqual(messages.slice(0, 2), ['starting', '[process] received SIGTERM, shutting down']);
    if (failStartup) {
      assert.ok(messages.includes('[app] failed to start application'));
      assert.ok(!messages.includes('closed'));
    } else {
      assert.deepEqual(messages.slice(2), ['started', 'closed']);
    }
  });
}
