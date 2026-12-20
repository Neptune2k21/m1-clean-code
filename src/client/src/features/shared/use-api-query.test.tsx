import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, it } from 'vitest';
import { ReviewApiError } from '../../api/review-api';
import { ReviewApiContext } from '../../api/review-api-context';
import { FakeReviewApi } from '../../test/fake-review-api';
import { useApiQuery } from './use-api-query';

function withApi({ children }: { children: ReactNode }) {
  return (
    <ReviewApiContext value={new FakeReviewApi()}>{children}</ReviewApiContext>
  );
}

it('ignore la réponse d’une requête remplacée par une plus récente', async () => {
  let failOutdatedRequest: (error: Error) => void = () => {};
  const outdatedQuery = () =>
    new Promise<string>((_, reject) => {
      failOutdatedRequest = reject;
    });
  const latestQuery = () => Promise.resolve('à jour');

  const { result, rerender } = renderHook(
    ({ query }) => useApiQuery(query, 'initial'),
    { wrapper: withApi, initialProps: { query: outdatedQuery } },
  );
  rerender({ query: latestQuery });
  await waitFor(() => expect(result.current.data).toBe('à jour'));

  await act(async () =>
    failOutdatedRequest(new ReviewApiError(500, 'Trop tard')),
  );

  expect(result.current.error).toBeNull();
});
