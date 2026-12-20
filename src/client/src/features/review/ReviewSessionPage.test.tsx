import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ReviewApiError } from '../../api/review-api';
import { aCard, anEvaluation, FakeReviewApi } from '../../test/fake-review-api';
import { renderWithApi } from '../../test/render-with-api';
import { ReviewSessionPage } from './ReviewSessionPage';

const MINOR_DEVIATION = anEvaluation({
  measuredValue: 12,
  deviationRate: 0.2,
  conformity: 'MINOR_DEVIATION',
});

function apiWithDueCards(...cards: ReturnType<typeof aCard>[]): FakeReviewApi {
  const api = new FakeReviewApi();
  api.dueCards = cards;
  return api;
}

function startSession(date = '') {
  const form = screen.getByRole('form', { name: 'Démarrer une session' });
  fireEvent.change(within(form).getByLabelText(/Date/), {
    target: { value: date },
  });
  fireEvent.submit(form);
}

const EVALUATION_RESULT = 'Résultat de l’évaluation';

async function evaluateCard(module: string, measure: string) {
  const card = await screen.findByRole('listitem', { name: module });
  fireEvent.change(within(card).getByLabelText('Mesure'), {
    target: { value: measure },
  });
  fireEvent.submit(within(card).getByRole('form'));
  const result = await within(card).findByLabelText(EVALUATION_RESULT);
  return { card, result };
}

it('démarre la session du jour et propose les fiches à revoir', async () => {
  const api = apiWithDueCards(aCard());
  renderWithApi(<ReviewSessionPage />, api);

  startSession();

  expect(await screen.findByText('Session du 21/12/2026')).toBeTruthy();
  expect(screen.getByText('Fiches revues : 0 / 1')).toBeTruthy();
  const card = screen.getByRole('listitem', {
    name: 'src/order/OrderService.ts',
  });
  expect(within(card).getByText('À faire')).toBeTruthy();
  expect(card.textContent).toContain('≤ 10');
  expect(api.startedSessionDates).toEqual(['2026-12-21']);
});

it('démarre la session à la date choisie', async () => {
  const api = apiWithDueCards();
  renderWithApi(<ReviewSessionPage />, api);

  startSession('2026-12-25');

  expect(await screen.findByText('Session du 25/12/2026')).toBeTruthy();
  expect(api.startedSessionDates).toEqual(['2026-12-25']);
});

it('indique qu’aucune fiche n’est à revoir', async () => {
  renderWithApi(<ReviewSessionPage />, apiWithDueCards());

  startSession();

  expect(
    await screen.findByText('Aucune fiche à revoir pour cette date.'),
  ).toBeTruthy();
});

it('refuse une deuxième session le même jour', async () => {
  renderWithApi(<ReviewSessionPage />, apiWithDueCards());
  startSession();
  await screen.findByText('Session du 21/12/2026');

  startSession();

  expect((await screen.findByRole('alert')).textContent).toBe(
    'Session déjà réalisée le 2026-12-21',
  );
});

it('évalue une mesure conforme puis la valide : la fiche monte de niveau', async () => {
  const api = apiWithDueCards(aCard());
  renderWithApi(<ReviewSessionPage />, api);
  startSession();

  const { card, result } = await evaluateCard('src/order/OrderService.ts', '8');
  expect(result.textContent).toContain('Conforme');
  expect(result.textContent).toContain('0 %');
  expect(within(card).queryByRole('button', { name: /dérogation/ })).toBeNull();

  fireEvent.click(
    within(card).getByRole('button', { name: 'Valider la revue' }),
  );

  expect((await within(card).findByRole('status')).textContent).toBe(
    'Revue enregistrée : Niveau 1 → Niveau 2',
  );
  expect(screen.getByText('Fiches revues : 1 / 1')).toBeTruthy();
  expect(api.evaluationRequests).toEqual([
    { cardId: 'card-1', measuredValue: 8 },
  ]);
  expect(api.reviewRequests).toEqual([
    { cardId: 'card-1', measuredValue: 8, forceConformity: false },
  ]);
});

it('montre l’écart d’une mesure non conforme et permet une dérogation', async () => {
  const api = apiWithDueCards(aCard({ level: 'LEVEL_3' }));
  api.evaluation = MINOR_DEVIATION;
  api.levelAfterReview = 'LEVEL_4';
  renderWithApi(<ReviewSessionPage />, api);
  startSession();

  const { card, result } = await evaluateCard(
    'src/order/OrderService.ts',
    '12',
  );
  expect(result.textContent).toContain('12');
  expect(result.textContent).toContain('≤ 10');
  expect(result.textContent).toContain('20 %');
  expect(result.textContent).toContain('Écart mineur');

  fireEvent.click(
    within(card).getByRole('button', {
      name: 'Forcer la conformité (dérogation)',
    }),
  );

  expect((await within(card).findByRole('status')).textContent).toBe(
    'Revue enregistrée : Niveau 3 → Niveau 4 (dérogation)',
  );
  expect(api.reviewRequests.at(-1)?.forceConformity).toBe(true);
});

it('repasse en saisie quand la mesure évaluée est modifiée', async () => {
  renderWithApi(<ReviewSessionPage />, apiWithDueCards(aCard()));
  startSession();
  const { card } = await evaluateCard('src/order/OrderService.ts', '8');

  fireEvent.change(within(card).getByLabelText('Mesure'), {
    target: { value: '9' },
  });

  expect(within(card).queryByLabelText(EVALUATION_RESULT)).toBeNull();
  expect(
    within(card).queryByRole('button', { name: 'Valider la revue' }),
  ).toBeNull();
});

it('affiche l’erreur de l’API sur la fiche concernée', async () => {
  const api = apiWithDueCards(aCard());
  renderWithApi(<ReviewSessionPage />, api);
  startSession();
  const { card } = await evaluateCard('src/order/OrderService.ts', '8');
  api.failNextCallWith(
    new ReviewApiError(400, 'Card card-1 has already been reviewed'),
  );

  fireEvent.click(
    within(card).getByRole('button', { name: 'Valider la revue' }),
  );

  expect((await within(card).findByRole('alert')).textContent).toBe(
    'Card card-1 has already been reviewed',
  );
  expect(screen.getByText('Fiches revues : 0 / 1')).toBeTruthy();
});

it('affiche le code de la métrique et le seuil brut si la métrique est inconnue', async () => {
  const api = apiWithDueCards(aCard());
  api.metrics = [];
  renderWithApi(<ReviewSessionPage />, api);
  startSession();

  const { card, result } = await evaluateCard('src/order/OrderService.ts', '8');

  expect(card.textContent).toContain('CYCLOMATIC_COMPLEXITY : 10');
  expect(result.textContent).toContain('≤ 10');
});
