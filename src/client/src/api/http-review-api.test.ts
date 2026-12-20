import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { HttpReviewApi } from './http-review-api';

const request = vi.fn<typeof fetch>();
const api = new HttpReviewApi('https://example.test/api/');

beforeEach(() => {
  vi.stubGlobal('fetch', request);
});

afterEach(() => {
  request.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each([
  [undefined, 'http://localhost:8080/metrics'],
  ['', 'http://localhost:8080/metrics'],
  ['https://example.test/api/', 'https://example.test/api/metrics'],
])('loads metrics using VITE_API_URL %s', async (url, expected) => {
  vi.stubEnv('VITE_API_URL', url);
  const metrics = [
    {
      code: 'TEST_COVERAGE',
      label: 'Coverage',
      unit: '%',
      comparison: 'AT_LEAST',
    },
  ];
  request.mockResolvedValue(Response.json(metrics));

  expect(await new HttpReviewApi().getMetrics()).toEqual(metrics);
  expect(request).toHaveBeenCalledWith(expected, { method: 'GET' });
});

it.each([
  [undefined, ''],
  [[], ''],
  [['back', 'a & b'], '?tags=back&tags=a+%26+b'],
] as const)('lists cards for tags %o', async (tags, suffix) => {
  request.mockResolvedValue(Response.json([]));
  expect(await api.getCards(tags)).toEqual([]);
  expect(request).toHaveBeenCalledWith(
    'https://example.test/api/cards' + suffix,
    { method: 'GET' },
  );
});

const draft = {
  module: 'src/order.ts',
  metric: 'TEST_COVERAGE',
  threshold: 80,
} as const;

it('posts card data and returns the created card', async () => {
  const card = { ...draft, id: 'a', level: 'LEVEL_1' };
  request.mockResolvedValue(Response.json(card, { status: 201 }));
  expect(await api.createCard(draft)).toEqual(card);
  expect(request).toHaveBeenCalledWith('https://example.test/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  });
});

it('preserves the server validation message', async () => {
  request.mockResolvedValue(
    Response.json({ message: 'Invalid threshold' }, { status: 400 }),
  );
  await expect(
    api.createCard({ ...draft, threshold: 0 }),
  ).rejects.toMatchObject({ status: 400, message: 'Invalid threshold' });
});

it.each([undefined, '2026-01-15'])(
  'opens a session with date %s',
  async (date) => {
    const session = { date: '2026-01-15', cards: [] };
    request.mockResolvedValue(Response.json(session, { status: 201 }));
    expect(await api.startReviewSession(date)).toEqual(session);
    expect(request).toHaveBeenCalledWith(
      'https://example.test/api/review-sessions',
      date
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date }),
          }
        : { method: 'POST' },
    );
  },
);

it('reports a duplicate session', async () => {
  request.mockResolvedValue(
    Response.json({ message: 'Session exists' }, { status: 409 }),
  );
  await expect(api.startReviewSession()).rejects.toMatchObject({
    status: 409,
    message: 'Session exists',
  });
});

const evaluation = {
  measuredValue: 0,
  threshold: 80,
  comparison: 'AT_LEAST',
  deviationRate: 1,
  conformity: 'MAJOR_DEVIATION',
};

it('previews a zero measure without recording a review', async () => {
  request.mockResolvedValue(Response.json(evaluation));
  expect(await api.evaluateMeasure('a', { measuredValue: 0 })).toEqual(
    evaluation,
  );
  expect(request).toHaveBeenCalledWith(
    'https://example.test/api/cards/a/evaluation',
    expect.objectContaining({ method: 'POST', body: '{"measuredValue":0}' }),
  );
});

it.each([true, false, undefined])(
  'records a review with forceConformity %s',
  async (forceConformity) => {
    const data = { measuredValue: 0, forceConformity };
    const outcome = {
      evaluation,
      previousLevel: 'LEVEL_1',
      waived: forceConformity ?? false,
      card: {
        ...draft,
        id: 'a',
        level: forceConformity ? 'LEVEL_2' : 'LEVEL_1',
      },
    };
    request.mockResolvedValue(Response.json(outcome));
    expect(await api.reviewCard('a', data)).toEqual(outcome);
    expect(request).toHaveBeenCalledWith(
      'https://example.test/api/cards/a/review',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify(data) }),
    );
  },
);

it('reports a missing card even without a response body', async () => {
  request.mockResolvedValue(new Response(null, { status: 404 }));
  await expect(
    api.evaluateMeasure('a', { measuredValue: 1 }),
  ).rejects.toMatchObject({ status: 404, message: 'HTTP 404' });
});

it('distinguishes a network failure from a server response', async () => {
  request.mockRejectedValue(new TypeError('Failed to fetch'));
  await expect(api.getCards()).rejects.toMatchObject({
    name: 'ReviewApiError',
    status: null,
  });
});
