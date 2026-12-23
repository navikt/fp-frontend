import { readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '../../../..');
const appPaths = ['apps/fp-frontend', 'apps/fp-avdelingsleder', 'apps/fp-journalforing'];
const domainAreas = ['fakta', 'prosess', 'sak'];

const extraAllowedImports = {
  'prosess/vilkar-overstyring': ['fakta/medlemskap'],
  'sak/aktor': ['sak/visittkort'],
  'sak/meldinger': ['sak/ukjent-adresse'],
  'sak/meny': ['fakta/verge'],
};

export const sourceExtensions = ['js', 'jsx', 'cjs', 'mjs', 'ts', 'tsx'];
const sourceExtensionGlob = `{${sourceExtensions.join(',')}}`;
export const sourceFilesGlob = `**/*.${sourceExtensionGlob}`;

const workspaceSourceFiles = [`{apps,packages}/${sourceFilesGlob}`];
const testCodeGlobs = [`**/*.{spec,test,stories}.${sourceExtensionGlob}`, '**/testdata/**/*', '**/.storybook/**/*'];
const testHelperPaths = ['packages/utils-test', 'packages/storybook-utils'];
const testPackages = [
  'msw',
  'msw-storybook-addon',
  'storybook',
  'vitest',
  'jsdom',
  '@navikt/fp-utils-test',
  '@navikt/fp-storybook-utils',
];
const testPackageScopes = ['@storybook', '@testing-library', '@vitest'];
const filesAllowedToImportTestCode = [
  ...testCodeGlobs,
  `**/*.config.${sourceExtensionGlob}`,
  ...testHelperPaths.map(path => `${path}/**`),
  'packages/config/**',
];

const architectureZones = [
  ...appPaths.map(target => ({
    target,
    from: appPaths.filter(path => path !== target),
    message: 'Apper skal ikke importere fra hverandre. Flytt delt kode til packages/.',
  })),
  { target: 'packages', from: 'apps', message: 'Pakker skal ikke importere fra apps/.' },
  ...domainAreas.flatMap(createDomainZones),
];

const testCodeMessage = 'Testkode og testbiblioteker skal ikke importeres i produksjonskode.';
const testCodeZones = [
  { target: ['apps', 'packages'], from: testHelperPaths, message: testCodeMessage },
  {
    target: ['apps', 'packages'],
    from: testCodeGlobs.map(glob => `{apps,packages}/${glob}`),
    message: testCodeMessage,
  },
];

export default [
  {
    name: 'fp/importgrenser',
    basePath: repoRoot,
    files: workspaceSourceFiles,
    rules: {
      'import-x/no-relative-packages': 'error',
      'import-x/no-restricted-paths': ['error', { basePath: repoRoot, zones: architectureZones }],
    },
  },
  {
    name: 'fp/testkode-i-produksjon',
    basePath: repoRoot,
    files: workspaceSourceFiles,
    ignores: filesAllowedToImportTestCode,
    rules: {
      'import-x/no-restricted-paths': [
        'error',
        { basePath: repoRoot, zones: [...architectureZones, ...testCodeZones] },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: createPackagePattern(testPackages, testPackageScopes),
              message: testCodeMessage,
            },
          ],
        },
      ],
    },
  },
  ...[
    ['{apps,packages}/*', 3],
    ['packages/*/*', 4],
  ].map(([workspace, depth]) => ({
    name: `fp/storybook-oppsett-${depth}`,
    basePath: repoRoot,
    files: [`${workspace}/.storybook/{main.ts,preview.tsx}`],
    rules: {
      // Storybook-oppsettene importerer felles konfigurasjon fra roten av repoet.
      'import-x/no-relative-packages': [
        'error',
        { ignore: [String.raw`^(?:\.\./){${depth}}\.storybook/(?:main|preview)-storybook$`] },
      ],
    },
  })),
];

function createDomainZones(area) {
  return readdirSync(resolve(repoRoot, 'packages', area), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .flatMap(({ name }) => {
      const workspace = `${area}/${name}`;
      const target = `packages/${workspace}`;
      const allowedImports = new Set([
        target,
        `packages/${area}/felles`,
        ...(extraAllowedImports[workspace] ?? []).map(path => `packages/${path}`),
      ]);

      return domainAreas.map(importArea => {
        const from = `packages/${importArea}`;
        const except = [...allowedImports]
          .filter(path => path.startsWith(`${from}/`))
          .map(path => relative(from, path));
        return {
          target,
          from,
          except,
          message:
            'Innenfor fakta, prosess og sak kan en pakke bare importere fra egen pakke eller felles i eget område.',
        };
      });
    });
}

function createPackagePattern(packages, scopes) {
  const packageNames = packages.map(name => RegExp.escape(name)).join('|');
  const scopeNames = scopes.map(scope => RegExp.escape(scope)).join('|');
  return `^(?:(?:${packageNames})(?:/|$)|(?:${scopeNames})/)`;
}
