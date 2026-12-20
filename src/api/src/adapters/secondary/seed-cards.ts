import { ReviewCard } from '../../domain/cards/review-card.js';
import type { MetricCatalog } from '../../domain/metrics/metric-catalog.js';
import { CardId } from '../../domain/value-objects/card-id.js';
import { Level } from '../../domain/value-objects/level.js';
import { ModulePath } from '../../domain/value-objects/module-path.js';
import type { OwnerId } from '../../domain/value-objects/owner-id.js';
import { ReviewDate } from '../../domain/value-objects/review-date.js';
import { Tag } from '../../domain/value-objects/tag.js';
import { Threshold } from '../../domain/value-objects/threshold.js';

interface SeedCard {
  readonly id: string;
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly tags: readonly string[];
  readonly level: string;
  readonly lastReviewDate: string | null;
}

const SEED_CARDS: readonly SeedCard[] = [
  {
    id: '0b6f5c1e-3d2a-4f8b-9c7e-1a2b3c4d5e01',
    module: 'src/order/OrderService.ts',
    metric: 'CYCLOMATIC_COMPLEXITY',
    threshold: 10,
    tags: ['back', 'domain'],
    level: 'LEVEL_1',
    lastReviewDate: null,
  },
  {
    id: '0b6f5c1e-3d2a-4f8b-9c7e-1a2b3c4d5e02',
    module: 'src/order/OrderService.ts',
    metric: 'TEST_COVERAGE',
    threshold: 80,
    tags: ['back', 'domain'],
    level: 'LEVEL_3',
    lastReviewDate: '2026-12-15',
  },
  {
    id: '0b6f5c1e-3d2a-4f8b-9c7e-1a2b3c4d5e03',
    module: 'src/client/components/CardList.tsx',
    metric: 'FUNCTION_LENGTH',
    threshold: 30,
    tags: ['front'],
    level: 'LEVEL_2',
    lastReviewDate: '2026-12-18',
  },
  {
    id: '0b6f5c1e-3d2a-4f8b-9c7e-1a2b3c4d5e04',
    module: 'src/api/adapters/CardController.ts',
    metric: 'PARAMETER_COUNT',
    threshold: 4,
    tags: ['back', 'adapters'],
    level: 'LEVEL_5',
    lastReviewDate: '2026-12-01',
  },
  {
    id: '0b6f5c1e-3d2a-4f8b-9c7e-1a2b3c4d5e05',
    module: 'src/legacy/InvoiceMapper.ts',
    metric: 'DUPLICATION_RATE',
    threshold: 5,
    tags: ['legacy'],
    level: 'LEVEL_1',
    lastReviewDate: '2026-12-19',
  },
];

export function seedCards(
  ownerId: OwnerId,
  metrics: MetricCatalog,
): readonly ReviewCard[] {
  return SEED_CARDS.map((seed) =>
    ReviewCard.restore({
      id: new CardId(seed.id),
      ownerId,
      module: new ModulePath(seed.module),
      metric: metrics.getByCode(seed.metric),
      threshold: new Threshold(seed.threshold),
      tags: seed.tags.map((tag) => new Tag(tag)),
      level: Level.fromCode(seed.level),
      lastReviewDate:
        seed.lastReviewDate === null
          ? null
          : new ReviewDate(seed.lastReviewDate),
    }),
  );
}
