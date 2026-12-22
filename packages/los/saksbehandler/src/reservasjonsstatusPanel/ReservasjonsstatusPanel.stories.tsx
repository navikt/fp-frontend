import { HttpResponse } from 'msw';

import { withQueryClient } from '@navikt/fp-storybook-utils';
import type { OppgaveDto } from '@navikt/fp-types';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
import { ReservasjonsstatusPanel } from './ReservasjonsstatusPanel';

const FELLES_OPPGAVE = {
  andreKriterier: [],
  behandlingsfrist: '2024-02-01',
  behandlingstype: 'BT-002',
  erTilSaksbehandling: true,
  fagsakYtelseType: 'FP',
  navn: 'Kari Nordmann',
  opprettetTidspunkt: '2024-01-01',
  personnummer: '12345678910',
  saksnummer: '12345',
  system: 'FPSAK',
} satisfies Partial<OppgaveDto>;

const oppgaver = [
  {
    ...FELLES_OPPGAVE,
    id: 0,
    behandlingId: '012',
    reservasjonStatus: {
      erReservert: false,
      erReservertAvInnloggetBruker: false,
    },
  },
  {
    ...FELLES_OPPGAVE,
    id: 1,
    behandlingId: '123',
    reservasjonStatus: {
      erReservert: true,
      erReservertAvInnloggetBruker: true,
      reservertAvIdent: 'Z123456',
      reservertTilTidspunkt: '2024-01-01T12:00:00',
    },
  },
  {
    ...FELLES_OPPGAVE,
    id: 2,
    behandlingId: '456',
    reservasjonStatus: {
      erReservert: true,
      erReservertAvInnloggetBruker: false,
      reservertAvIdent: 'Z123456',
      reservertTilTidspunkt: '2024-01-01T12:00:00',
      reservertAvNavn: 'Ola Nordmann',
    },
  },
] satisfies OppgaveDto[];

const meta = preview.meta({
  title: 'ReservasjonsstatusPanel',
  component: ReservasjonsstatusPanel,
  decorators: [withQueryClient],

  beforeEach({ msw }) {
    msw.use(mockHttp.get('OPPGAVER_FOR_FAGSAKER', () => HttpResponse.json(oppgaver)));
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
