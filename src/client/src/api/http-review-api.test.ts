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
