import { expect, it } from 'vitest';
import { toCardUserData } from './card-form-data';

function formWith(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

it('convertit les champs du formulaire en données de fiche', () => {
  const form = formWith({
    module: ' src/order/OrderService.ts ',
    metric: 'TEST_COVERAGE',
    threshold: '80',
    tags: 'back, domain',
  });

  expect(toCardUserData(form)).toEqual({
    module: 'src/order/OrderService.ts',
    metric: 'TEST_COVERAGE',
    threshold: 80,
    tags: ['back', 'domain'],
  });
});

it('envoie une liste de tags vide quand le champ est absent', () => {
  const form = formWith({
    module: 'a.ts',
    metric: 'TEST_COVERAGE',
    threshold: '1',
  });

  expect(toCardUserData(form).tags).toEqual([]);
});
