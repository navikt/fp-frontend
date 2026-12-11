import { http, HttpResponse } from 'msw';

import { withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { LosUrl } from '../data/fplosSaksbehandlerApi';
import { ReservasjonsstatusPanel } from './ReservasjonsstatusPanel';

const oppgaver = [
  {
    id: 0,
    behandlingId: '012',
    reservasjonStatus: {
      erReservert: false,
      erReservertAvInnloggetBruker: false,
    },
  },
  {
    id: 1,
    behandlingId: '123',
    reservasjonStatus: {
      erReservert: true,
      erReservertAvInnloggetBruker: true,
      reservertAvBrukerIdent: 'Z123456',
      reservertTidspunkt: '2024-01-01T12:00:00',
    },
  },
  {
    id: 2,
    behandlingId: '456',
    reservasjonStatus: {
      erReservert: true,
      erReservertAvInnloggetBruker: false,
      reservertAvBrukerIdent: 'Z123456',
      reservertTidspunkt: '2024-01-01T12:00:00',
      reservertAvNavn: 'Ola Nordmann',
    },
  },
];

const meta = preview.meta({
  title: 'ReservasjonsstatusPanel',
  component: ReservasjonsstatusPanel,
  decorators: [withQueryClient],

  beforeEach({ msw }) {
    msw.use(http.get(LosUrl.OPPGAVER_FOR_FAGSAKER, () => HttpResponse.json(oppgaver)));
  },
});

export const ErIkkeReservert = meta.story({
  args: {
    saksnummer: '12345',
    behandlingUuid: oppgaver[0]!.behandlingId,
    kanVeilede: false,
  },
});

export const ErReservertPåInnloggetBruker = meta.story({
  args: {
    saksnummer: '12345',
    behandlingUuid: oppgaver[1]!.behandlingId,
    kanVeilede: false,
  },
});

export const ErReservertPåAnnenBruker = meta.story({
  args: {
    saksnummer: '12345',
    behandlingUuid: oppgaver[2]!.behandlingId,
    kanVeilede: false,
  },
});

export const VeilederReservertPåAnnenBruker = meta.story({
  args: {
    saksnummer: '12345',
    behandlingUuid: oppgaver[2]!.behandlingId,
    kanVeilede: true,
  },
});

export const VeilederReservertPåInnloggetBruker = meta.story({
  args: {
    saksnummer: '12345',
    behandlingUuid: oppgaver[1]!.behandlingId,
    kanVeilede: true,
  },
});
