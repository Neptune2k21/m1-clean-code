import { useState, type FormEvent } from 'react';
import { useReviewApi } from '../../api/review-api-context';
import type { ReviewSession } from '../../api/review-types';
import { errorMessage } from '../shared/error-message';
import { readTextField } from '../shared/form-fields';

interface StartSessionFormProps {
  readonly onStarted: (session: ReviewSession) => void;
}

const DATE_FIELD = 'date';

export function StartSessionForm({ onStarted }: StartSessionFormProps) {
  const api = useReviewApi();
  const [error, setError] = useState<string | null>(null);

  async function startSession(date: string) {
    try {
      onStarted(await api.startReviewSession(date || undefined));
      setError(null);
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void startSession(
      readTextField(new FormData(event.currentTarget), DATE_FIELD),
    );
  }

  return (
    <form aria-label="Démarrer une session" onSubmit={handleSubmit}>
      <label>
        Date (aujourd’hui si vide)
        <input name={DATE_FIELD} type="date" />
      </label>
      <button type="submit">Démarrer la session</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
