import { useCallback, useEffect, useState } from 'react';
import { useReviewApi } from '../../api/review-api-context';
import type { ReviewApi } from '../../api/review-api';
import { errorMessage } from './error-message';

export interface ApiQuery<T> {
  readonly data: T;
  readonly error: string | null;
  reload(): void;
}

/**
 * Loads data from the review API and reloads it when the query changes.
 * The query must keep the same identity between renders (module function or
 * useCallback), otherwise it is sent again on every render.
 */
export function useApiQuery<T>(
  query: (api: ReviewApi) => Promise<T>,
  initialData: T,
): ApiQuery<T> {
  const api = useReviewApi();
  const [data, setData] = useState(initialData);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isLatestRequest = true;
    void query(api).then(
      (loaded) => {
        if (isLatestRequest) {
          setData(loaded);
          setError(null);
        }
      },
      (failure: unknown) => {
        if (isLatestRequest) setError(errorMessage(failure));
      },
    );
    return () => {
      isLatestRequest = false;
    };
  }, [api, query, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return { data, error, reload };
}
