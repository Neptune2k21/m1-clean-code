export class InvalidLevelTransitionError extends Error {
  constructor() {
    super('Cannot transition from a stabilized level');
    this.name = 'InvalidLevelTransitionError';
  }
}

type ActiveLevelCode = `LEVEL_${1 | 2 | 3 | 4 | 5 | 6}`;

/**
 * Immutable review level in a finite-state machine.
 * The transition table maps each active level to its next and previous levels.
 * Reset returns any active level to LEVEL_1. STABILIZED rejects all transitions.
 */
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
    return this.transition('next');
  }

  stepBack(): Level {
    return this.transition('stepBack');
  }

  reset(): Level {
    return this.transition('reset');
  }

  private transition(action: 'next' | 'stepBack' | 'reset'): Level {
    if (this.code === 'STABILIZED') {
      throw new InvalidLevelTransitionError();
    }

    return action === 'reset' ? Level.LEVEL_1 : transitions[this.code][action];
  }
}

const transitions: Record<ActiveLevelCode, { next: Level; stepBack: Level }> = {
  LEVEL_1: { next: Level.LEVEL_2, stepBack: Level.LEVEL_1 },
  LEVEL_2: { next: Level.LEVEL_3, stepBack: Level.LEVEL_1 },
  LEVEL_3: { next: Level.LEVEL_4, stepBack: Level.LEVEL_2 },
  LEVEL_4: { next: Level.LEVEL_5, stepBack: Level.LEVEL_3 },
  LEVEL_5: { next: Level.LEVEL_6, stepBack: Level.LEVEL_4 },
  LEVEL_6: { next: Level.STABILIZED, stepBack: Level.LEVEL_5 },
};
