import type { FormEvent } from 'react';
import { parseTags } from '../../domain/tags';
import { readTextField } from '../shared/form-fields';

interface TagFilterProps {
  readonly onFilter: (tags: readonly string[]) => void;
}

const TAGS_FIELD = 'tags';

export function TagFilter({ onFilter }: TagFilterProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const tags = readTextField(new FormData(event.currentTarget), TAGS_FIELD);
    onFilter(parseTags(tags));
  }

  return (
    <form
      aria-label="Filtrer par tags"
      onSubmit={handleSubmit}
      onReset={() => onFilter([])}
    >
      <label>
        Tags
        <input name={TAGS_FIELD} placeholder="back, domain" />
      </label>
      <button type="submit">Filtrer</button>
      <button type="reset">Tout afficher</button>
    </form>
  );
}
