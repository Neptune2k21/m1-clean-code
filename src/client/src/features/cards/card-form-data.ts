import type { CardUserData, MetricCode } from '../../api/review-types';
import { parseTags } from '../../domain/tags';
import { readTextField } from '../shared/form-fields';

export const CARD_FIELDS = {
  module: 'module',
  metric: 'metric',
  threshold: 'threshold',
  tags: 'tags',
} as const;

export function toCardUserData(form: FormData): CardUserData {
  return {
    module: readTextField(form, CARD_FIELDS.module),
    metric: readTextField(form, CARD_FIELDS.metric) as MetricCode,
    threshold: Number(readTextField(form, CARD_FIELDS.threshold)),
    tags: parseTags(readTextField(form, CARD_FIELDS.tags)),
  };
}
