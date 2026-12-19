import assert from 'node:assert/strict';
import test from 'node:test';

test('NestJS serves the API on port 3000', async () => {
  const response = await fetch('http://localhost:3000/');
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "Bienvenue sur l'API Clean Code");
});

test('Vite serves the React entry point on port 5173', async () => {
  const response = await fetch('http://localhost:5173/');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /id="root"/);
});
