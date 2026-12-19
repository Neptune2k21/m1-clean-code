import { screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';


it('affiche le nom du projet comme titre principal', async () => {
  document.body.innerHTML = '<div id="root"></div>';
  await import('./main');
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('M1 Clean Code'));
});
