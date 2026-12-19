import { join } from 'node:path';
import { cruise } from 'dependency-cruiser';
import extractDepcruiseOptions from 'dependency-cruiser/config-utl/extract-depcruise-options';

const CONFIG_FILE = join(
  import.meta.dirname,
  '..',
  '..',
  '.dependency-cruiser.mjs',
);
const FIXTURES_DIR = join(import.meta.dirname, 'fixtures');
const INTENTIONAL_VIOLATION = /\/uses-[^/]+\.ts$/;

interface Violation {
  rule: string;
  file: string;
}

async function cruiseFixtures(): Promise<Violation[]> {
  const options = await extractDepcruiseOptions(CONFIG_FILE);
  const { output } = await cruise(['src'], {
    ...options,
    baseDir: FIXTURES_DIR,
  });
  if (typeof output === 'string') {
    throw new TypeError('dependency-cruiser should return a structured result');
  }
  return output.summary.violations.map(({ rule, from }) => ({
    rule: rule.name,
    file: from,
  }));
}

describe('règles de l’architecture hexagonale', () => {
  let violations: Violation[];

  beforeAll(async () => {
    violations = await cruiseFixtures();
  });

  it.each([
    [
      'domain-depends-on-nothing',
      [
        'src/domain/uses-application.ts',
        'src/domain/uses-nestjs.ts',
        'src/domain/uses-node-builtin.ts',
      ],
    ],
    [
      'application-depends-only-on-domain',
      ['src/application/uses-adapter.ts', 'src/application/uses-nestjs.ts'],
    ],
    [
      'core-without-nestjs',
      ['src/application/uses-nestjs.ts', 'src/domain/uses-nestjs.ts'],
    ],
    [
      'adapters-isolated-from-each-other',
      [
        'src/adapters/primary/uses-secondary-adapter.ts',
        'src/adapters/secondary/uses-primary-adapter.ts',
      ],
    ],
  ])(
    'la règle %s signale les violations volontaires',
    (rule, expectedFiles) => {
      const files = violations
        .filter((violation) => violation.rule === rule)
        .map(({ file }) => file);
      expect(files.toSorted()).toEqual(expectedFiles);
    },
  );

  it('laisse passer les dépendances prévues par l’hexagone', () => {
    const allowedFilesReported = violations.filter(
      ({ file }) => !INTENTIONAL_VIOLATION.test(file),
    );
    expect(allowedFilesReported).toEqual([]);
  });
});
