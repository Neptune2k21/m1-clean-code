import { ReviewApiError } from '../../api/review-api';

const UNEXPECTED_ERROR = 'Une erreur inattendue est survenue.';

export function errorMessage(error: unknown): string {
  return error instanceof ReviewApiError ? error.message : UNEXPECTED_ERROR;
}
