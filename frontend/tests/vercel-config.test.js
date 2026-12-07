import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
const vercelConfig = JSON.parse(
  readFileSync(path.join(repositoryRoot, 'vercel.json'), 'utf8')
);

test('declares existing Vite and FastAPI services', () => {
  const { backend, frontend } = vercelConfig.services;

  assert.equal(backend.root, 'backend');
  assert.equal(backend.framework, 'fastapi');
  assert.equal(backend.entrypoint, 'main:app');
  assert.ok(existsSync(path.join(repositoryRoot, backend.root, 'main.py')));

  assert.equal(frontend.root, 'frontend');
  assert.equal(frontend.framework, 'vite');
  assert.ok(existsSync(path.join(repositoryRoot, frontend.root, 'package.json')));
});

test('routes API requests to FastAPI before the frontend catch-all', () => {
  assert.deepEqual(
    vercelConfig.rewrites.map(({ source, destination }) => ({
      source,
      service: destination.service
    })),
    [
      { source: '/api/(.*)', service: 'backend' },
      { source: '/(.*)', service: 'frontend' }
    ]
  );
});
