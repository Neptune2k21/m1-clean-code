import { expect, it } from 'vitest';
import { ReviewApiError } from '../../api/review-api';
import { errorMessage } from './error-message';

it('reprend le message renvoyé par l’API', () => {
  expect(errorMessage(new ReviewApiError(400, 'Seuil invalide'))).toBe(
    'Seuil invalide',
  );
});

it('masque le détail d’une erreur inattendue', () => {
  expect(errorMessage(new TypeError('x is undefined'))).toBe(
    'Une erreur inattendue est survenue.',
  );
});
