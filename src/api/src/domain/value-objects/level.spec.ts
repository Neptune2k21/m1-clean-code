import { Level } from './level.js';

describe('Level', () => {
  it.each([
    ['LEVEL_1', 1],
    ['LEVEL_2', 2],
    ['LEVEL_3', 3],
    ['LEVEL_4', 5],
    ['LEVEL_5', 8],
    ['LEVEL_6', 13],
    ['STABILIZED', null],
  ] as const)('defines %s with a fixed delay', (code, delayInDays) => {
    const level = Level[code];

    expect(level).toMatchObject({ code, delayInDays });
    expect(Object.isFrozen(level)).toBe(true);
  });
});
