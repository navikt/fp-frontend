import { HttpResponse } from 'msw';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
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
      mockHttp.post('SAKSBEHANDLER_SOK', () => HttpResponse.json(saksbehandler)),
      mockHttp.post('OPPRETT_NY_SAKSBEHANDLER', () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    avdelingensSaksbehandlere: [],
  },
});

export const AlleredeLagtTil = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.post('SAKSBEHANDLER_SOK', () => HttpResponse.json(saksbehandler)),
      mockHttp.post('OPPRETT_NY_SAKSBEHANDLER', () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    avdelingensSaksbehandlere: [saksbehandler],
  },
});

export const SaksbehandlerFinnesIkke = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.post('SAKSBEHANDLER_SOK', () => new HttpResponse(null, { status: 204 })),
      mockHttp.post('OPPRETT_NY_SAKSBEHANDLER', () => new HttpResponse(null, { status: 200 })),
    );
  },

  args: {
    avdelingensSaksbehandlere: [saksbehandler],
  },
});
