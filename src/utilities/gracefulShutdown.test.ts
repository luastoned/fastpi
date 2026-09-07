import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';

import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import { setupShutdownHandlers } from './src/utilities/gracefulShutdown';
      const mode = process.env.SHUTDOWN_TEST_MODE;
      setupShutdownHandlers({
        shutdownTimeoutMs: 500,
        stopApp: async () => {
          if (mode === 'pending') await new Promise(() => {});
          if (mode === 'failure') throw new Error('cleanup failed');
          if (mode === 'leaked-handle') setInterval(() => {}, 1000);
          if (mode === 'output') process.stdout.write('x'.repeat(1024 * 1024));
          if (mode === 'repeated') {
            await new Promise((resolve) => setTimeout(resolve, 10));
            process.stdout.write('closed');
          }
        },
      });
      process.emit('SIGTERM');
      if (mode === 'repeated') process.emit('SIGINT');
    `,
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  plugins: [
    {
      name: 'test-logger',
      setup(builder) {
        builder.onResolve({ filter: /^\.\/logger$/ }, () => ({ path: 'logger', namespace: 'test' }));
        builder.onLoad({ filter: /.*/, namespace: 'test' }, () => ({
          contents: 'export const logInfo = () => {}; export const logError = (message) => console.error(message);',
        }));
      },
    },
  ],
});

const code = outputFiles[0]?.text;
assert.ok(code);

for (const mode of ['output', 'pending', 'leaked-handle', 'failure', 'repeated']) {
  test(`shutdown handles ${mode}`, { timeout: 5000 }, async (t) => {
    const child = spawn(process.execPath, ['--input-type=module', '--eval', code], {
      env: { ...process.env, SHUTDOWN_TEST_MODE: mode },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    t.after(() => {
      if (child.exitCode === null) child.kill('SIGKILL');
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    const [exitCode, signal] = await once(child, 'close');
    assert.equal(signal, null);
    assert.equal(exitCode, mode === 'output' || mode === 'repeated' ? 0 : 1, stderr);
    if (mode === 'output') assert.equal(stdout, 'x'.repeat(1024 * 1024));
    if (mode === 'repeated') assert.equal(stdout, 'closed');
    if (mode === 'pending' || mode === 'leaked-handle') assert.match(stderr, /shutdown timed out/);
    if (mode === 'failure') assert.match(stderr, /shutdown failed/);
  });
}
