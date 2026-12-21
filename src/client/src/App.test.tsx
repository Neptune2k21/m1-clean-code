import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { App } from './App';
import { renderWithApi } from './test/render-with-api';

it('affiche le nom du projet comme titre principal', () => {
  renderWithApi(<App />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    'M1 Clean Code',
  );
});

it('ouvre la page des fiches par défaut', async () => {
  renderWithApi(<App />);
  expect(
    await screen.findByRole('heading', { name: 'Mes fiches' }),
  ).toBeTruthy();
  expect(
    screen
      .getByRole('button', { name: 'Mes fiches' })
      .getAttribute('aria-current'),
  ).toBe('page');
});

it('passe à la session de revue depuis la navigation', async () => {
  renderWithApi(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Session de revue' }));

  expect(
    await screen.findByRole('heading', { name: 'Session de revue' }),
  ).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'Mes fiches' })).toBeNull();
});
