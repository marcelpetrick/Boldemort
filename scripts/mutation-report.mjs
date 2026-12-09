// SPDX-License-Identifier: GPL-3.0-or-later
import { readdir, readFile, writeFile } from 'node:fs/promises';

const directory = 'reports/mutation';
const report = JSON.parse(await readFile(directory + '/mutation.json', 'utf8'));
const sourceFiles = (await readdir('src', { recursive: true }))
  .filter((name) => name.endsWith('.ts'))
  .map((name) => 'src/' + name);
const statuses = [
  'Killed',
  'Survived',
  'NoCoverage',
  'Timeout',
  'RuntimeError',
  'CompileError',
];
const coreFiles = new Set(
  ['analysis', 'document', 'markdown', 'selection', 'unicode'].map(
    (name) => 'src/' + name + '.ts',
  ),
);
const emptyCounts = () =>
  Object.fromEntries(statuses.map((status) => [status, 0]));
const totals = emptyCounts();
const core = emptyCounts();
const files = {};

for (const name of sourceFiles.sort()) {
  const mutants = report.files[name]?.mutants;
  if (!mutants?.length) throw new Error('Missing mutation results for ' + name);
  const counts = emptyCounts();
  for (const { status } of mutants) {
    if (!Object.hasOwn(counts, status))
      throw new Error('Unexpected mutation status in ' + name + ': ' + status);
    counts[status]++;
    totals[status]++;
    if (coreFiles.has(name)) core[status]++;
  }
  files[name] = counts;
}

const eligible = Object.values(totals).reduce((sum, count) => sum + count, 0);
const coreDetected = core.Killed + core.Timeout;
const coreValid = coreDetected + core.Survived + core.NoCoverage;
const summary = { killed: totals.Killed, eligible, totals, files, core };
await writeFile(
  directory + '/summary.json',
  JSON.stringify(summary, null, 2) + '\n',
);

process.stdout.write(
  'Application mutation score ' +
    ((100 * totals.Killed) / eligible).toFixed(2) +
    '% (' +
    totals.Killed +
    '/' +
    eligible +
    ')\n',
);
process.stdout.write(JSON.stringify(totals) + '\n');
if (totals.Killed * 100 < eligible * 80)
  throw new Error('Application mutation score must be at least 80%.');

// Preserve the original 95% gate and compare its Stryker score against
// the last verified result for the five original files in v0.5.1 CI.
if (
  !coreValid ||
  coreDetected * 100 < coreValid * 95 ||
  coreDetected * 2014 < coreValid * 1923
)
  throw new Error('Core Stryker score regressed from the v0.5.1 CI baseline.');

const baselinePath = process.env.MUTATION_BASELINE;
if (baselinePath) {
  const prior = JSON.parse(await readFile(baselinePath, 'utf8'));
  if (
    !Number.isSafeInteger(prior.killed) ||
    !Number.isSafeInteger(prior.eligible) ||
    prior.eligible <= 0 ||
    prior.killed < 0 ||
    prior.killed > prior.eligible
  )
    throw new Error('The previous mutation report has invalid counts.');
  if (totals.Killed * prior.eligible < prior.killed * eligible)
    throw new Error(
      'Application mutation score regressed from the previous main CI run.',
    );
}
