import { readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '../../..');
const appPaths = ['apps/fp-frontend', 'apps/fp-avdelingsleder', 'apps/fp-journalforing'];
const domainAreas = ['fakta', 'prosess', 'sak'];

const panelPolicy = {
  allowedInOwnArea: ['felles'],
  message: 'Innenfor fakta, prosess og sak kan en pakke bare importere fra egen pakke eller felles i eget område.',
};

const domainPolicies = {
  fakta: panelPolicy,
  prosess: {
    ...panelPolicy,
    extraAllowedImports: { 'vilkar-overstyring': ['fakta/medlemskap'] },
  },
  sak: {
    ...panelPolicy,
    extraAllowedImports: { meny: ['fakta/verge'] },
  },
};

const sourceExtensions = '{js,jsx,cjs,mjs,ts,tsx,cts,mts}';
const workspaceSourceFiles = [`{apps,packages}/**/*.${sourceExtensions}`];
const testHelperPaths = ['packages/utils-test', 'packages/storybook-utils'];
const filesAllowedToImportTestCode = [
  `**/*.{spec,test,stories}.${sourceExtensions}`,
  `**/*.config.${sourceExtensions}`,
  '**/testdata/**',
  '**/.storybook/**',
  ...testHelperPaths.map(path => `${path}/**`),
  'packages/config/**',
];

const domainZones = Object.entries(domainPolicies).flatMap(([area, policy]) => createDomainZones(area, policy));

const architectureZones = [
  ...appPaths.map(target => ({
    target,
    from: appPaths.filter(path => path !== target),
    message: 'Apper skal ikke importere fra hverandre. Flytt delt kode til packages/.',
  })),
  { target: 'packages', from: 'apps', message: 'Pakker skal ikke importere fra apps/.' },
  ...domainZones,
];

const testCodeMessage = 'Testkode og testbiblioteker skal ikke importeres i produksjonskode.';
const testCodeZones = [
  { target: ['apps', 'packages'], from: testHelperPaths, message: testCodeMessage },
  {
    target: ['apps', 'packages'],
    from: ['{apps,packages}/**/testdata/**/*', `{apps,packages}/**/*.stories.${sourceExtensions}`],
    message: testCodeMessage,
  },
];

export const importBoundariesConfigs = [
  {
    basePath: repoRoot,
    files: workspaceSourceFiles,
    rules: {
      'import-x/no-relative-packages': 'error',
      'import-x/no-restricted-paths': ['error', { basePath: repoRoot, zones: architectureZones }],
    },
  },
  {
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
              regex:
                '^(?:(?:msw(?:-storybook-addon)?|storybook|vitest|jsdom|@navikt/fp-(?:utils-test|storybook-utils))(?:/|$)|@(?:storybook|testing-library|vitest)/)',
              message: testCodeMessage,
            },
          ],
        },
      ],
    },
  },
  {
    basePath: repoRoot,
    files: ['{apps,packages}/**/.storybook/{main,preview}.{ts,tsx}'],
    rules: {
      // Storybook-oppsettene importerer felles konfigurasjon fra roten av repoet.
      'import-x/no-relative-packages': 'off',
    },
  },
];

function createDomainZones(area, { allowedInOwnArea = [], extraAllowedImports = {}, message }) {
  return readdirSync(resolve(repoRoot, 'packages', area), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .flatMap(({ name }) => {
      const target = `packages/${area}/${name}`;
      const allowedImports = new Set([
        target,
        ...allowedInOwnArea.map(packageName => `packages/${area}/${packageName}`),
        ...(extraAllowedImports[name] ?? []).map(path => `packages/${path}`),
      ]);

      return domainAreas.map(importArea => {
        const from = `packages/${importArea}`;
        const except = [...allowedImports]
          .filter(path => path.startsWith(`${from}/`))
          .map(path => relative(from, path));
        return { target, from, except, message };
      });
    });
}
