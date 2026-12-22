const WORKSPACE = '^(apps/[^/]+|packages/(?:config|fakta|los|prosess|sak)/[^/]+|packages/[^/]+)/';

const TESTKODE = [
  '\\.(spec|stories)\\.[cm]?[jt]sx?$',
  '/(testdata|\\.storybook)/',
  '\\.config\\.[cm]?[jt]s$',
  '^packages/(utils-test|storybook-utils|config/[^/]+)/',
].join('|');

const TESTBIBLIOTEK = [
  'node_modules/(msw|msw-storybook-addon|storybook|vitest|jsdom)/',
  'node_modules/@(storybook|testing-library|vitest)/',
].join('|');

const PANELPAKKE = '^packages/(fakta|prosess)/([^/]+)/';
const DOMENEPAKKER = '^packages/(fakta|prosess|sak)/';
const EGEN_PAKKE_ELLER_FELLES = '^packages/$1/($2|felles)/';

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'app-ikke-til-annen-app',
      comment: 'En app skal ikke importere fra en annen app. Flytt delt kode til packages/.',
      severity: 'error',
      from: { path: '^apps/([^/]+)/' },
      to: { path: '^apps/', pathNot: '^apps/$1/' },
    },
    {
      name: 'pakke-ikke-til-app',
      comment: 'Pakker skal ikke importere fra apps/.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    {
      name: 'ingen-relativ-import-mellom-pakker',
      comment: 'Importer andre workspaces med pakkenavnet (@navikt/fp-*), ikke med relativ sti.',
      severity: 'error',
      from: { path: WORKSPACE },
      to: { path: '^(apps|packages)/', pathNot: '^$1/', dependencyTypes: ['local'] },
    },
    {
      name: 'panel-ikke-til-annen-domenepakke',
      comment:
        'Fakta- og prosesspakker skal bare importere fra felles-pakken i eget område, ikke fra andre paneler eller sak/.',
      severity: 'error',
      from: { path: PANELPAKKE, pathNot: '^packages/prosess/vilkar-overstyring/' },
      to: { path: DOMENEPAKKER, pathNot: EGEN_PAKKE_ELLER_FELLES },
    },
    {
      name: 'vilkar-overstyring-kun-til-medlemskap',
      comment: 'Eksisterende unntak: vilkar-overstyring gjenbruker medlemskapsvurderingen fra fakta/medlemskap.',
      severity: 'error',
      from: { path: '^packages/(prosess)/(vilkar-overstyring)/' },
      to: { path: DOMENEPAKKER, pathNot: [EGEN_PAKKE_ELLER_FELLES, '^packages/fakta/medlemskap/'] },
    },
    {
      name: 'sak-ikke-til-panel',
      comment: 'Sakspakker skal ikke importere fra fakta/ eller prosess/.',
      severity: 'error',
      from: { path: '^packages/sak/', pathNot: '^packages/sak/meny/' },
      to: { path: '^packages/(fakta|prosess)/' },
    },
    {
      name: 'meny-kun-til-verge',
      comment: 'Eksisterende unntak: sak/meny gjenbruker vergeskjemaet fra fakta/verge.',
      severity: 'error',
      from: { path: '^packages/sak/meny/' },
      to: { path: '^packages/(fakta|prosess)/', pathNot: '^packages/fakta/verge/' },
    },
    {
      name: 'ingen-sykel-mellom-pakker',
      comment: 'Sirkulær avhengighet som går på tvers av workspaces.',
      severity: 'error',
      from: { path: WORKSPACE },
      to: { circular: true, via: { pathNot: '^$1/' } },
    },
    {
      name: 'ingen-sykel-i-pakke',
      comment: 'Sirkulær avhengighet innenfor én app eller pakke.',
      severity: 'warn',
      from: { path: WORKSPACE },
      to: { circular: true, viaOnly: { path: '^$1/' } },
    },
    {
      name: 'ingen-testbibliotek-i-prodkode',
      comment: 'msw, Storybook og testbibliotek hører hjemme i tester, stories, testdata/ og .storybook/.',
      severity: 'error',
      from: { path: WORKSPACE, pathNot: TESTKODE },
      to: { path: TESTBIBLIOTEK },
    },
    {
      name: 'ingen-testkode-i-prodkode',
      comment: 'Produksjonskode skal ikke importere utils-test, storybook-utils, testdata eller stories.',
      severity: 'error',
      from: { path: WORKSPACE, pathNot: TESTKODE },
      to: { path: '^packages/(utils-test|storybook-utils)/|^(apps|packages)/.*(/testdata/|\\.stories\\.)' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    // Må ikke treffe node_modules/<pakke>/dist/, da forsvinner bl.a. vitest og storybook fra grafen.
    exclude: { path: '^(apps|packages)/(?!.*node_modules/).*(dist|\\.storybook-static-build|\\.turbo)/' },
    tsPreCompilationDeps: true,
    // Alle workspaces arver samme tsconfig uten paths, så én felles holder.
    tsConfig: { fileName: 'apps/fp-frontend/tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      mainFields: ['module', 'main', 'types'],
    },
  },
};
