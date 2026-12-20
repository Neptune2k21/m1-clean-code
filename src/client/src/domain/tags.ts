const TAG_SEPARATOR = ',';

/** Turns « back, domain, back » into ['back', 'domain']. */
export function parseTags(input: string): string[] {
  const tags = input
    .split(TAG_SEPARATOR)
    .map((tag) => tag.trim())
    .filter((tag) => tag !== '');
  return [...new Set(tags)];
}
