import { http, HttpResponse } from 'msw';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { LosUrl } from '../data/fplosAvdelingslederApi';
import { SaksbehandlereTabell } from './SaksbehandlereTabell';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/saksbehandlere/SaksbehandlereTabell',
  component: SaksbehandlereTabell,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      http.post(LosUrl.SLETT_SAKSBEHANDLER, () => new HttpResponse(null, { status: 200 })),
      http.get(LosUrl.SAKSBEHANDLERE_FOR_AVDELING, () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    valgtAvdelingEnhet: 'Nav Vikafossen',
  },
});

export const Default = meta.story({
  args: {
    saksbehandlere: [
      {
        brukerIdent: 'R12122',
        navn: 'Espen Utvikler',
        ansattAvdeling: 'Oslo',
      },
      {
        brukerIdent: 'S53343',
        navn: 'Steffen',
        ansattAvdeling: 'Oslo',
      },
      {
        brukerIdent: 'H11111',
        navn: 'Hildegunn',
        ansattAvdeling: 'Drammen',
      },
    ],
  },
});

export const TomTabell = meta.story({
  args: {
    saksbehandlere: [],
  },
});

export const MedSaksbehandlerUtenAnsattAvdeling = meta.story({
  args: {
    saksbehandlere: [
      {
        brukerIdent: 'X1111',
        navn: 'Ukjent saksbehandler (X11111)',
      },
      {
        brukerIdent: 'H11111',
        navn: 'Hildegunn',
        ansattAvdeling: 'Drammen',
      },
    ],
  },
});
