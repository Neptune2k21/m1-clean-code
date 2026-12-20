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
  const metrics = [{code: 'TEST_COVERAGE', label: 'Coverage', unit: '%', comparison: 'AT_LEAST'}];
  request.mockResolvedValue(Response.json(metrics));

  expect(await new HttpReviewApi().getMetrics()).toEqual(metrics);
  expect(request).toHaveBeenCalledWith(expected, {method:'GET'});
});

it.each([
  [undefined, ''],
  [[], ''],
  [['back', 'a & b'], '?tags=back&tags=a+%26+b'],
] as const)('lists cards for tags %o', async (tags, suffix) => {
  request.mockResolvedValue(Response.json([]));
  expect(await api.getCards(tags)).toEqual([]);
  expect(request).toHaveBeenCalledWith('https://example.test/api/cards' + suffix, {method:'GET'});
});

const draft = { module: 'src/order.ts', metric: 'TEST_COVERAGE', threshold: 80 } as const;

it('posts card data and returns the created card', async () => {
  const card = {...draft, id: 'a', level: 'LEVEL_1'};
  request.mockResolvedValue(Response.json(card, {status:201}));
  expect(await api.createCard(draft)).toEqual(card);
  expect(request).toHaveBeenCalledWith('https://example.test/api/cards', {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(draft)
  });
});

it('preserves the server validation message', async () => {
  request.mockResolvedValue(Response.json({message:'Invalid threshold'}, {status:400}));
  await expect(api.createCard({...draft, threshold:0})).rejects.toMatchObject({status:400, message:'Invalid threshold'});
});
