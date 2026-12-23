import { HttpResponse } from 'msw';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import { type SaksbehandlereOgSaksbehandlerGrupper } from '@navikt/fp-types';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
import { GrupperPanel } from './GrupperPanel';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const AVDELING_SAKSBEHANDLERE = [
  {
    brukerIdent: 'ident1',
    navn: 'Anders Utvikler',
  },
  {
    brukerIdent: 'ident12',
    navn: 'Espen Utvikler',
    ansattAvdeling: 'Avdeling Å',
  },
  {
    brukerIdent: 'ident4',
    navn: 'Olga Utvikler',
    ansattAvdeling: 'Avdeling Å',
  },
  {
    brukerIdent: 'ident3',
    navn: 'Klara Utvikler',
    ansattAvdeling: 'Avdeling Å',
  },
];

const SAKSBEHANDLERE_OG_SAKSBEHANDLER_GRUPPER = {
  saksbehandlerGrupper: [
    {
      gruppeId: 1,
      gruppeNavn: 'Dette er navnet på en gruppe',
      saksbehandlere: [
        {
          brukerIdent: 'ident1',
          navn: 'Anders Utvikler',
        },
      ],
    },
  ],
} satisfies SaksbehandlereOgSaksbehandlerGrupper;

const meta = preview.meta({
  title: 'los/avdelingsleder/grupper/GrupperPanel',
  component: GrupperPanel,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('HENT_GRUPPER', () => HttpResponse.json(SAKSBEHANDLERE_OG_SAKSBEHANDLER_GRUPPER)),
      mockHttp.post('OPPRETT_GRUPPE', () => new HttpResponse(null, { status: 200 })),
      mockHttp.post('LEGG_SAKSBEHANDLER_TIL_GRUPPE', () => new HttpResponse(null, { status: 200 })),
      mockHttp.post('SLETT_GRUPPE', () => new HttpResponse(null, { status: 200 })),
      mockHttp.post('FJERN_SAKSBEHANDLER_FRA_GRUPPE', () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    valgtAvdelingEnhet: '1',
    avdelingensSaksbehandlere: AVDELING_SAKSBEHANDLERE,
  },
});

export const Default = meta.story();
