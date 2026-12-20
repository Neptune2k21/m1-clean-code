import { expect, it } from 'vitest';
import { parseTags } from './tags';

it.each([
  ['', []],
  ['back', ['back']],
  [' back , domain ', ['back', 'domain']],
  ['back,,domain, ', ['back', 'domain']],
  ['back, domain, back', ['back', 'domain']],
])('lit « %s » comme %j', (input, tags) => {
  expect(parseTags(input)).toEqual(tags);
});
