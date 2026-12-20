import type { Card, Metric } from '../../api/review-types';
import { levelLabel } from '../../domain/levels';
import { reviewDateLabel } from '../../domain/review-dates';
import { thresholdLabel } from '../../domain/thresholds';

interface CardListProps {
  readonly cards: readonly Card[];
  readonly metrics: readonly Metric[];
}

function CardRow({ card, metric }: { card: Card; metric?: Metric }) {
  return (
    <tr>
      <td>{card.module}</td>
      <td>{metric?.label ?? card.metric}</td>
      <td>
        {metric ? thresholdLabel(card.threshold, metric) : card.threshold}
      </td>
      <td>{levelLabel(card.level)}</td>
      <td>{reviewDateLabel(card.lastReviewDate)}</td>
      <td>{card.tags?.join(', ')}</td>
    </tr>
  );
}

export function CardList({ cards, metrics }: CardListProps) {
  if (cards.length === 0) {
    return <p>Aucune fiche.</p>;
  }

  const metricsByCode = new Map(metrics.map((metric) => [metric.code, metric]));
  return (
    <table aria-label="Fiches de revue">
      <thead>
        <tr>
          <th>Module</th>
          <th>Métrique</th>
          <th>Seuil</th>
          <th>Niveau</th>
          <th>Dernière revue</th>
          <th>Tags</th>
        </tr>
      </thead>
      <tbody>
        {cards.map((card) => (
          <CardRow
            key={card.id}
            card={card}
            metric={metricsByCode.get(card.metric)}
          />
        ))}
      </tbody>
    </table>
  );
}
