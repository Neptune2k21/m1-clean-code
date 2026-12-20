import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { ReviewApiContext } from '../api/review-api-context';
import { FakeReviewApi } from './fake-review-api';

export function renderWithApi(ui: ReactElement, api = new FakeReviewApi()) {
  return {
    api,
    ...render(<ReviewApiContext value={api}>{ui}</ReviewApiContext>),
  };
}
