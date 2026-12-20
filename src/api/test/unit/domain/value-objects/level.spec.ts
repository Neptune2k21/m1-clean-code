import {
  InvalidLevelTransitionError,
  Level,
  UnknownLevelError,
} from '../../../../src/domain/value-objects/level.js';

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

  it.each([
    [Level.LEVEL_1, Level.LEVEL_2],
    [Level.LEVEL_2, Level.LEVEL_3],
    [Level.LEVEL_3, Level.LEVEL_4],
    [Level.LEVEL_4, Level.LEVEL_5],
    [Level.LEVEL_5, Level.LEVEL_6],
    [Level.LEVEL_6, Level.STABILIZED],
  ])('advances %o to %o', (source, target) => {
    expect(source.next()).toBe(target);
  });

  it.each([
    [Level.LEVEL_1, Level.LEVEL_1],
    [Level.LEVEL_2, Level.LEVEL_1],
    [Level.LEVEL_3, Level.LEVEL_2],
    [Level.LEVEL_4, Level.LEVEL_3],
    [Level.LEVEL_5, Level.LEVEL_4],
    [Level.LEVEL_6, Level.LEVEL_5],
  ])('steps back from %o to %o', (source, target) => {
    expect(source.stepBack()).toBe(target);
  });

  it.each([
    Level.LEVEL_1,
    Level.LEVEL_2,
    Level.LEVEL_3,
    Level.LEVEL_4,
    Level.LEVEL_5,
    Level.LEVEL_6,
  ])('resets %o to level 1', (source) => {
    expect(source.reset()).toBe(Level.LEVEL_1);
  });

  it.each(['next', 'stepBack', 'reset'] as const)(
    'rejects %s from STABILIZED',
    (operation) => {
      expect(() => Level.STABILIZED[operation]()).toThrow(
        InvalidLevelTransitionError,
      );
    },
  );

  it.each([
    Level.LEVEL_1,
    Level.LEVEL_2,
    Level.LEVEL_3,
    Level.LEVEL_4,
    Level.LEVEL_5,
    Level.LEVEL_6,
    Level.STABILIZED,
  ])('finds %o from its code', (level) => {
    expect(Level.fromCode(level.code)).toBe(level);
  });

  it.each(['LEVEL_0', 'LEVEL_7', 'level_1', ''])(
    'rejects the unknown code %j',
    (code) => {
      expect(() => Level.fromCode(code)).toThrow(UnknownLevelError);
    },
  );
});
