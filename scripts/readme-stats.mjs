import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const README = path.join(ROOT, 'README.md');
const CHECK = process.argv.includes('--check');

const LAYERS = {
  api: [
    ['domain', '`domain`, règles métier'],
    ['application', "`application`, cas d'usage"],
    ['adapters/primary', '`adapters/primary`, HTTP'],
    ['adapters/secondary', '`adapters/secondary`, stockage, horloge, UUID'],
  ],
  client: [
    ['features', '`features`, écrans'],
    ['api', '`api`, port et adaptateur HTTP'],
    ['domain', '`domain`, mise en forme'],
    ['App.tsx', '`App.tsx`, navigation'],
  ],
};

// ---------- exécution des tests ----------
function vitest(app, args) {
  execFileSync(
    'pnpm',
    ['--filter', `./src/${app}`, 'exec', 'vitest', 'run', ...args],
    { cwd: ROOT, stdio: 'inherit' },
  );
}
function runTests() {
  const json = (file) => [
    '--reporter=dot',
    '--reporter=json',
    `--outputFile.json=coverage/${file}`,
  ];
  const coverage = [
    '--coverage',
    '--coverage.reporter=text-summary',
    '--coverage.reporter=html',
    '--coverage.reporter=json-summary',
  ];
  vitest('api', [...coverage, ...json('unit-results.json')]);
  vitest('api', [
    '--config',
    './vitest.config.e2e.ts',
    ...json('e2e-results.json'),
  ]);
  vitest('client', [...coverage, ...json('unit-results.json')]);
}

// ---------- lecture des rapports ----------
const readJson = (app, file) =>
  JSON.parse(
    readFileSync(path.join(ROOT, 'src', app, 'coverage', file), 'utf8'),
  );
const passed = (app, file) => readJson(app, file).numPassedTests;

function layerOf(app, file) {
  const rel = file.split(`/src/${app}/src/`)[1] ?? '';
  return LAYERS[app].find(
    ([key]) => rel === key || rel.startsWith(`${key}/`),
  )?.[0];
}
function coverageByLayer(app) {
  const summary = readJson(app, 'coverage-summary.json');
  const empty = () => ({ files: 0, lines: [0, 0], branches: [0, 0] });
  const layers = Object.fromEntries(LAYERS[app].map(([key]) => [key, empty()]));
  const total = empty();
  for (const [file, cov] of Object.entries(summary)) {
    if (file === 'total' || cov.lines.total === 0) continue;
    for (const target of [layers[layerOf(app, file)], total].filter(Boolean)) {
      target.files += 1;
      target.lines[0] += cov.lines.covered;
      target.lines[1] += cov.lines.total;
      target.branches[0] += cov.branches.covered;
      target.branches[1] += cov.branches.total;
    }
  }
  return { layers, total };
}

// ---------- rendu Markdown ----------
const pct = ([covered, total]) => (total === 0 ? 100 : (100 * covered) / total);
const fr = (n) => `${(Math.floor(n * 10) / 10).toLocaleString('fr-FR')} %`;
const cell = (pair) => `${fr(pct(pair))} (${pair[0]}/${pair[1]})`;
const color = (p) => (p >= 90 ? '2f9e44' : p >= 75 ? 'f08c00' : 'e03131');
const shield = (s) =>
  encodeURIComponent(s).replaceAll('-', '--').replaceAll('_', '__');
const badge = (label, message, hex) =>
  `![${label}](https://img.shields.io/badge/${shield(label)}-${shield(message)}-${hex})`;

function coverageTable(stats) {
  const rows = [
    '| Application | Partie | Fichiers | Lignes | Branches |',
    '| --- | --- | ---: | ---: | ---: |',
  ];
  for (const [app, title] of [
    ['api', 'API'],
    ['client', 'Client'],
  ]) {
    const { layers, total } = stats[app];
    LAYERS[app].forEach(([key, label], i) => {
      const l = layers[key];
      if (l.files)
        rows.push(
          `| ${i === 0 ? `**${title}**` : ''} | ${label} | ${l.files} | ${cell(l.lines)} | ${cell(l.branches)} |`,
        );
    });
    rows.push(
      `| | **Total ${title}** | ${total.files} | **${fr(pct(total.lines))}** | **${fr(pct(total.branches))}** |`,
    );
  }
  return rows.join('\n');
}

function blocks() {
  const stats = {
    api: coverageByLayer('api'),
    client: coverageByLayer('client'),
  };
  const tests = {
    api: passed('api', 'unit-results.json'),
    e2e: passed('api', 'e2e-results.json'),
    client: passed('client', 'unit-results.json'),
  };
  const apiLines = pct(stats.api.total.lines),
    clientLines = pct(stats.client.total.lines);
  return {
    badges: [
      badge('tests API', `${tests.api} unitaires + ${tests.e2e} e2e`, '2f9e44'),
      badge('tests client', String(tests.client), '2f9e44'),
      badge('couverture API', `${fr(apiLines)} lignes`, color(apiLines)),
      badge(
        'couverture client',
        `${fr(clientLines)} lignes`,
        color(clientLines),
      ),
    ].join('\n'),
    coverage: coverageTable(stats),
  };
}

function inject(markdown, name, content) {
  const start = `<!-- stats:${name}:start -->`,
    end = `<!-- stats:${name}:end -->`;
  const from = markdown.indexOf(start),
    to = markdown.indexOf(end);
  if (from < 0 || to < from)
    throw new Error(`Bloc ${name} introuvable dans README.md`);
  return `${markdown.slice(0, from + start.length)}\n${content}\n${markdown.slice(to)}`;
}

// ---------- main ----------
runTests();
const generated = blocks();
const current = readFileSync(README, 'utf8');
const updated = Object.entries(generated).reduce(
  (md, [name, content]) => inject(md, name, content),
  current,
);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `## Tests et couverture\n\n${generated.badges}\n\n${generated.coverage}\n`,
  );
}
if (CHECK) {
  if (updated !== current) {
    console.error(
      '\nREADME.md ne correspond plus aux tests : lancer `make coverage` et commiter le README.',
    );
    process.exit(1);
  }
  console.log('\nREADME.md est à jour.');
} else {
  writeFileSync(README, updated);
  console.log(
    updated === current
      ? '\nREADME.md déjà à jour.'
      : '\nREADME.md mis à jour.',
  );
}
