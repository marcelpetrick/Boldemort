// SPDX-License-Identifier: GPL-3.0-or-later
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const [runId, coveragePath, mutationPath] = process.argv.slice(2);
const repository = process.env.GITHUB_REPOSITORY;
if (
  !/^\d+$/u.test(runId ?? '') ||
  !/^[\w.-]+\/[\w.-]+$/u.test(repository ?? '')
)
  throw new Error('The CI run ID and GitHub repository are required.');

const commit = execFileSync('git', ['rev-parse', 'HEAD'], {
  encoding: 'utf8',
}).trim();
const { totals } = JSON.parse(await readFile(coveragePath, 'utf8'));
const { killed, eligible } = JSON.parse(await readFile(mutationPath, 'utf8'));
const directory = 'dist/quality';
const metrics = [
  {
    id: 'line',
    label: 'line coverage',
    numerator: totals.lines.covered,
    denominator: totals.lines.total,
    minimum: 100,
  },
  {
    id: 'branch',
    label: 'branch coverage',
    numerator: totals.branches.covered,
    denominator: totals.branches.total,
    minimum: 100,
  },
  {
    id: 'mutation',
    label: 'mutation score',
    numerator: killed,
    denominator: eligible,
    minimum: 80,
  },
];

await mkdir(directory, { recursive: true });
for (const metric of metrics) {
  const { id, label, numerator, denominator, minimum } = metric;
  if (
    !Number.isSafeInteger(numerator) ||
    !Number.isSafeInteger(denominator) ||
    denominator <= 0 ||
    numerator > denominator ||
    100 * numerator < minimum * denominator
  )
    throw new Error('Cannot publish invalid or failing metric: ' + label);
  const value = ((100 * numerator) / denominator).toFixed(2) + '%';
  const labelWidth = label.length * 7 + 12;
  const width = labelWidth + 54;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${label}: ${value}">
  <title>${label}: ${value}</title>
  <rect width="${width}" height="20" rx="3" fill="#26704d"/>
  <rect width="${labelWidth}" height="20" rx="3" fill="#424242"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana, sans-serif" font-size="11">
    <text x="${labelWidth / 2}" y="14">${label}</text>
    <text x="${labelWidth + 27}" y="14">${value}</text>
  </g>
</svg>\n`;
  await writeFile(directory + '/' + id + '.svg', svg);
}

await writeFile(
  directory + '/metrics.json',
  JSON.stringify(
    {
      commit,
      run: 'https://github.com/' + repository + '/actions/runs/' + runId,
      metrics,
    },
    null,
    2,
  ) + '\n',
);
