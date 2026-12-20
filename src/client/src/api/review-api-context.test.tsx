import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { ReviewApi } from './review-api';
import { ReviewApiContext, useReviewApi } from './review-api-context';

it('provides the injected API without making a request', () => {
  const api: ReviewApi = {
    getMetrics: vi.fn(),
    getCards: vi.fn(),
    createCard: vi.fn(),
    startReviewSession: vi.fn(),
    evaluateMeasure: vi.fn(),
    reviewCard: vi.fn(),
  };
  const { result } = renderHook(() => useReviewApi(), {
    wrapper: ({ children }) => (
      <ReviewApiContext value={api}>{children}</ReviewApiContext>
    ),
  });

  expect(result.current).toBe(api);
  for (const method of Object.values(api))
    expect(method).not.toHaveBeenCalled();
});

it('reports missing API wiring', () => {
  expect(() => renderHook(() => useReviewApi())).toThrow(
    'Missing ReviewApi provider',
  );
});
