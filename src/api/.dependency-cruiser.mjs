/**
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
export default {
  forbidden: [
    {
      name: 'domain-depends-on-nothing',
      comment:
        'Le domaine ne dépend que de lui-même : ni application, ni adapters, ni librairie, ni module Node.',
      severity: 'error',
      from: { path: '^src/domain/' },
      to: { pathNot: '^src/domain/' },
    },
    {
      name: 'application-depends-only-on-domain',
      comment:
        "L'application ne dépend que du domaine et d'elle-même : les détails techniques passent par ses ports.",
      severity: 'error',
      from: { path: '^src/application/' },
      to: { pathNot: '^src/(application|domain)/' },
    },
    {
      name: 'core-without-nestjs',
      comment:
        'NestJS reste dans les adapters et la composition root, jamais dans le cœur.',
      severity: 'error',
      from: { path: '^src/(domain|application)/' },
      to: { path: '(^|/)@nestjs/' },
    },
    {
      name: 'adapters-isolated-from-each-other',
      comment:
        'Un adapter primaire passe par un cas d’usage pour atteindre un adapter secondaire, et inversement.',
      severity: 'error',
      from: { path: '^src/adapters/(primary|secondary)/' },
      to: {
        path: '^src/adapters/(primary|secondary)/',
        pathNot: '^src/adapters/$1/',
      },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '\\.spec\\.ts$' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
