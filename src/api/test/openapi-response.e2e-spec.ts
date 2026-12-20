import { expectSwaggerResponse } from './helpers/swagger-response.js';

const metric = {
  code: 'TEST_COVERAGE',
  label: 'Couverture',
  unit: '%',
  comparison: 'AT_LEAST',
};

const card = {
  id: '0b6f5c1e-3d2a-4f8b-9c7e-1a2b3c4d5e01',
  module: 'src/clock.ts',
  metric: 'TEST_COVERAGE',
  threshold: 80,
  level: 'LEVEL_1',
  lastReviewDate: null,
};

it('accepts a card with a nullable review date', () => {
  expectSwaggerResponse('get', '/cards', { status: 200, body: [card] });
});

it.each([
  { ...metric, comparison: undefined },
  { ...metric, comparison: 'EQUAL' },
])('rejects a metric outside the contract', (body) => {
  expect(() =>
    expectSwaggerResponse('get', '/metrics', { status: 200, body: [body] }),
  ).toThrow(/comparison/);
});

it.each([
  [{ ...card, id: 'not-a-uuid' }, 'id'],
  [{ ...card, lastReviewDate: '2026-02-30' }, 'lastReviewDate'],
  [{ ...card, threshold: '80' }, 'threshold'],
  [{ ...card, threshold: 0 }, 'threshold'],
])('rejects an invalid card response at %j (%s)', (body, field) => {
  expect(() =>
    expectSwaggerResponse('get', '/cards', { status: 200, body: [body] }),
  ).toThrow(new RegExp(field));
});

it('rejects undocumented statuses', () => {
  expect(() =>
    expectSwaggerResponse('get', '/metrics', { status: 404, body: {} }),
  ).toThrow(/404/);
});

it('rejects a documented error without its message', () => {
  expect(() =>
    expectSwaggerResponse('post', '/cards', { status: 400, body: {} }),
  ).toThrow(/message/);
});
