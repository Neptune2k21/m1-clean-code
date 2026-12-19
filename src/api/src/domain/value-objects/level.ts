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
}
