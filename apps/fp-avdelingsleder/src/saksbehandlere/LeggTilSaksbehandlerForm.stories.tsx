import { http, HttpResponse } from 'msw';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { LosUrl } from '../data/fplosAvdelingslederApi';
import { LeggTilSaksbehandlerForm } from './LeggTilSaksbehandlerForm';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const saksbehandler = {
  brukerIdent: 'P123456',
  navn: 'Espen Utvikler',
  ansattAvdeling: 'Avdeling Å',
};

const meta = preview.meta({
  title: 'los/avdelingsleder/saksbehandlere/LeggTilSaksbehandlerForm',
  component: LeggTilSaksbehandlerForm,
  decorators: [withIntl, withQueryClient],
  args: {
    valgtAvdelingEnhet: '1',
  },
});

export const Default = meta.story({
  beforeEach({ msw }) {
    msw.use(
      http.post(encodeURI(LosUrl.SAKSBEHANDLER_SOK), () => HttpResponse.json(saksbehandler)),
      http.post(LosUrl.OPPRETT_NY_SAKSBEHANDLER, () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    avdelingensSaksbehandlere: [],
  },
});

export const AlleredeLagtTil = meta.story({
  beforeEach({ msw }) {
    msw.use(
      http.post(encodeURI(LosUrl.SAKSBEHANDLER_SOK), () => HttpResponse.json(saksbehandler)),
      http.post(LosUrl.OPPRETT_NY_SAKSBEHANDLER, () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    avdelingensSaksbehandlere: [saksbehandler],
  },
});

export const SaksbehandlerFinnesIkke = meta.story({
  beforeEach({ msw }) {
    msw.use(
      http.post(encodeURI(LosUrl.SAKSBEHANDLER_SOK), () => new HttpResponse(null, { status: 204 })),
      http.post(LosUrl.OPPRETT_NY_SAKSBEHANDLER, () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    avdelingensSaksbehandlere: [saksbehandler],
  },
});
