import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ReviewApiError } from '../../api/review-api';
import { aCard, FakeReviewApi } from '../../test/fake-review-api';
import { renderWithApi } from '../../test/render-with-api';
import { CardsPage } from './CardsPage';

function apiWithCards(...cards: ReturnType<typeof aCard>[]): FakeReviewApi {
  const api = new FakeReviewApi();
  api.cards = cards;
  return api;
}

function fillCardForm(fields: Record<string, string>) {
  const form = screen.getByRole('form', { name: 'Nouvelle fiche' });
  for (const [label, value] of Object.entries(fields)) {
    fireEvent.change(within(form).getByLabelText(label), { target: { value } });
  }
  fireEvent.submit(form);
}

function filterByTags(value: string) {
  const filter = screen.getByRole('form', { name: 'Filtrer par tags' });
  fireEvent.change(within(filter).getByLabelText('Tags'), {
    target: { value },
  });
  fireEvent.submit(filter);
}

it('affiche les fiches avec leur seuil, leur niveau et leur dernière revue', async () => {
  renderWithApi(
    <CardsPage />,
    apiWithCards(aCard({ level: 'LEVEL_3', lastReviewDate: '2026-12-18' })),
  );

  const row = await screen.findByRole('row', { name: /OrderService/ });
  expect(row.textContent).toContain('Complexité cyclomatique maximale');
  expect(row.textContent).toContain('≤ 10');
  expect(row.textContent).toContain('Niveau 3');
  expect(row.textContent).toContain('18/12/2026');
});

it('indique qu’il n’y a encore aucune fiche', async () => {
  renderWithApi(<CardsPage />);

  expect(await screen.findByText('Aucune fiche.')).toBeTruthy();
});

it('affiche le code de la métrique quand elle est inconnue du catalogue', async () => {
  const api = apiWithCards(aCard());
  api.metrics = [];
  renderWithApi(<CardsPage />, api);

  const row = await screen.findByRole('row', { name: /OrderService/ });
  expect(row.textContent).toContain('CYCLOMATIC_COMPLEXITY');
});

it('filtre les fiches qui ont au moins un des tags saisis', async () => {
  const api = apiWithCards(
    aCard({ id: 'a', module: 'back.ts', tags: ['back'] }),
    aCard({ id: 'b', module: 'front.ts', tags: ['front'] }),
  );
  renderWithApi(<CardsPage />, api);
  await screen.findByText('front.ts');

  filterByTags('back, domain');

  await screen.findByText('back.ts');
  expect(screen.queryByText('front.ts')).toBeNull();
  expect(api.requestedTags.at(-1)).toEqual(['back', 'domain']);
});

it('réaffiche toutes les fiches quand on retire le filtre', async () => {
  const api = apiWithCards(aCard({ tags: ['back'] }));
  renderWithApi(<CardsPage />, api);
  filterByTags('back');
  await screen.findByText('src/order/OrderService.ts');

  fireEvent.reset(screen.getByRole('form', { name: 'Filtrer par tags' }));

  await screen.findByText('src/order/OrderService.ts');
  expect(api.requestedTags.at(-1)).toEqual([]);
});

it('crée une fiche au niveau 1 et l’ajoute à la liste', async () => {
  const { api } = renderWithApi(<CardsPage />);
  await screen.findByRole('option', { name: 'Couverture de test' });

  fillCardForm({
    Module: 'src/cart/Cart.ts',
    Métrique: 'TEST_COVERAGE',
    Seuil: '80',
    Tags: 'front, domain',
  });

  expect((await screen.findByRole('status')).textContent).toBe(
    'Fiche créée au niveau 1.',
  );
  expect(await screen.findByText('src/cart/Cart.ts')).toBeTruthy();
  expect(api.createdCards).toEqual([
    {
      module: 'src/cart/Cart.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
      tags: ['front', 'domain'],
    },
  ]);
});

it('affiche le message de l’API quand la fiche est refusée', async () => {
  const { api } = renderWithApi(<CardsPage />);
  await screen.findByText('Aucune fiche.');
  api.failNextCallWith(
    new ReviewApiError(400, 'Le seuil doit être strictement positif'),
  );

  fillCardForm({ Module: 'a.ts', Seuil: '0' });

  expect((await screen.findByRole('alert')).textContent).toBe(
    'Le seuil doit être strictement positif',
  );
});

it('signale une API inaccessible au chargement', async () => {
  const api = new FakeReviewApi();
  api.failNextCallWith(new ReviewApiError(null, 'API inaccessible'));
  renderWithApi(<CardsPage />, api);

  expect((await screen.findByRole('alert')).textContent).toBe(
    'API inaccessible',
  );
});
