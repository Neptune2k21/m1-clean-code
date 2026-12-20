import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { App } from './App';
import { renderWithApi } from './test/render-with-api';

it('affiche le nom du projet comme titre principal', () => {
  renderWithApi(<App />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    'M1 Clean Code',
  );
});

it('affiche la page des fiches', async () => {
  renderWithApi(<App />);
  expect(
    await screen.findByRole('heading', { name: 'Mes fiches' }),
  ).toBeTruthy();
});
