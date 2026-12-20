import { vi } from 'vitest';
import { DefaultUserProvider } from '../../../../src/adapters/secondary/default-user-provider.js';
import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { CardNotFoundError } from '../../../../src/application/cards/card-not-found-error.js';
import { EvaluateMeasure } from '../../../../src/application/cards/evaluate-measure.js';
import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';

function reviewedCard(owner = 'alice') {
  return ReviewCard.restore({
    id: new CardId('coverage'),
    ownerId: new OwnerId(owner),
    module: new ModulePath('src/order.ts'),
    metric: metricCatalog.getByCode('TEST_COVERAGE'),
    threshold: new Threshold(80),
    level: Level.LEVEL_2,
    lastReviewDate: new ReviewDate('2026-12-01'),
  });
}

function setup() {
  const cards = new InMemoryCardRepository();
  const save = vi.spyOn(cards, 'save');
  const useCase = new EvaluateMeasure(
    cards,
    new DefaultUserProvider(new OwnerId('alice')),
  );
  return { cards, save, useCase };
}

// Checked by TypeScript only.
export function checkCardId(useCase: EvaluateMeasure, ownerId: OwnerId) {
  // @ts-expect-error An owner id cannot identify a card.
  return useCase.execute({ cardId: ownerId, measuredValue: 90 });
}

describe('EvaluateMeasure', () => {
  it.each([
    { measuredValue: 60, deviationRate: 0.25, conformity: 'MAJOR_DEVIATION' },
    { measuredValue: 90, deviationRate: 0, conformity: 'CONFORM' },
  ])(
    'previews $measuredValue without changing or saving the card',
    async ({ measuredValue, deviationRate, conformity }) => {
      const { cards, save, useCase } = setup();
      const card = reviewedCard();
      const { level, lastReviewDate } = card;
      const lookup = vi.spyOn(cards, 'findById').mockResolvedValue(card);

      const result = await useCase.execute({ cardId: card.id, measuredValue });

      expect(lookup).toHaveBeenCalledWith(card.id);
      expect(result).toEqual({
        measuredValue,
        threshold: 80,
        comparison: 'AT_LEAST',
        deviationRate,
        conformity,
      });
      expect(card.level).toBe(level);
      expect(card.lastReviewDate).toBe(lastReviewDate);
      expect(save).not.toHaveBeenCalled();
    },
  );

  it('reports an unknown card without saving', async () => {
    const { save, useCase } = setup();

    await expect(
      useCase.execute({ cardId: new CardId('missing'), measuredValue: 90 }),
    ).rejects.toBeInstanceOf(CardNotFoundError);
    expect(save).not.toHaveBeenCalled();
  });

  it("hides another owner's card without saving", async () => {
    const { cards, save, useCase } = setup();
    const card = reviewedCard('bob');
    await cards.save(card);
    save.mockClear();

    await expect(
      useCase.execute({ cardId: card.id, measuredValue: 90 }),
    ).rejects.toBeInstanceOf(CardNotFoundError);
    expect(save).not.toHaveBeenCalled();
  });
});
