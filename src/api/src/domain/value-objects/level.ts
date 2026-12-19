type ActiveLevelCode = `LEVEL_${1 | 2 | 3 | 4 | 5 | 6}`;

export class Level {
  static readonly LEVEL_1 = new Level('LEVEL_1', 1);
  static readonly LEVEL_2 = new Level('LEVEL_2', 2);
  static readonly LEVEL_3 = new Level('LEVEL_3', 3);
  static readonly LEVEL_4 = new Level('LEVEL_4', 5);
  static readonly LEVEL_5 = new Level('LEVEL_5', 8);
  static readonly LEVEL_6 = new Level('LEVEL_6', 13);
  static readonly STABILIZED = new Level('STABILIZED', null);

  private constructor(
    readonly code: ActiveLevelCode | 'STABILIZED',
    readonly delayInDays: number | null,
  ) {
    Object.freeze(this);
  }

  next(): Level {
    if (this.code === 'STABILIZED') {
      throw new Error('Cannot advance a stabilized level');
    }

    return nextLevels[this.code];
  }
}

const nextLevels: Record<ActiveLevelCode, Level> = {
  LEVEL_1: Level.LEVEL_2,
  LEVEL_2: Level.LEVEL_3,
  LEVEL_3: Level.LEVEL_4,
  LEVEL_4: Level.LEVEL_5,
  LEVEL_5: Level.LEVEL_6,
  LEVEL_6: Level.STABILIZED,
};
