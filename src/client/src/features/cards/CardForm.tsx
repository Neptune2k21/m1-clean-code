import { useState, type FormEvent } from 'react';
import { useReviewApi } from '../../api/review-api-context';
import type { Metric } from '../../api/review-types';
import { errorMessage } from '../shared/error-message';
import { CARD_FIELDS, toCardUserData } from './card-form-data';

interface CardFormProps {
  readonly metrics: readonly Metric[];
  readonly onCreated: () => void;
}

type Feedback = { kind: 'success' | 'error'; message: string } | null;

const CARD_CREATED = 'Fiche créée au niveau 1.';

export function CardForm({ metrics, onCreated }: CardFormProps) {
  const api = useReviewApi();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function createCard(form: HTMLFormElement) {
    setIsSubmitting(true);
    try {
      await api.createCard(toCardUserData(new FormData(form)));
      form.reset();
      setFeedback({ kind: 'success', message: CARD_CREATED });
      onCreated();
    } catch (failure) {
      setFeedback({ kind: 'error', message: errorMessage(failure) });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void createCard(event.currentTarget);
  }

  return (
    <form aria-label="Nouvelle fiche" onSubmit={handleSubmit}>
      <h3>Nouvelle fiche</h3>
      <label>
        Module
        <input
          name={CARD_FIELDS.module}
          placeholder="src/order/OrderService.ts"
          required
        />
      </label>
      <label>
        Métrique
        <select name={CARD_FIELDS.metric} required>
          {metrics.map((metric) => (
            <option key={metric.code} value={metric.code}>
              {metric.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Seuil
        <input
          name={CARD_FIELDS.threshold}
          type="number"
          min="0"
          step="any"
          required
        />
      </label>
      <label>
        Tags
        <input name={CARD_FIELDS.tags} placeholder="back, domain" />
      </label>
      <button type="submit" disabled={isSubmitting}>
        Créer la fiche
      </button>
      {feedback && (
        <p role={feedback.kind === 'error' ? 'alert' : 'status'}>
          {feedback.message}
        </p>
      )}
    </form>
  );
}
