import { http, HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { alleKodeverkLos, withQueryClient } from '@navikt/fp-storybook-utils';
import {
  type LosAsyncPollingStatus,
  type NavAnsatt,
  type OppgaveDto,
  type OppgaveDtoMedStatus,
  type SakslisteDto,
} from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { LosUrl } from './data/fplosSaksbehandlerApi';
import { SaksbehandlerIndex } from './SaksbehandlerIndex';

const SAKSLISTER = [
  {
    sakslisteId: 1,
    navn: 'Saksliste 1',
    sortering: {
      sorteringType: 'BEHFRIST',
      fra: 1,
      til: 4,
      periodefilter: 'RELATIV_PERIODE_DAGER',
    },
    behandlingTyper: ['BT-002'],
    fagsakYtelseTyper: ['FP'],
    sorteringTyper: [{ sorteringType: 'BEHFRIST', feltType: 'DATO' }],
    saksbehandlere: [],
    andreKriterie: {
      inkluder: ['TIL_BESLUTTER', 'HASTER'],
      ekskluder: ['PAPIRSOKNAD', 'REVURDERING_INNTEKTSMELDING', 'KODE7_SAK', 'ARBEID_INNTEKT'],
    },
  },
  {
    sakslisteId: 2,
    navn: 'Beslutter kø',
    sortering: {
      sorteringType: 'BEHFRIST',
      fra: 1,
      til: 4,
      periodefilter: 'RELATIV_PERIODE_DAGER',
    },
    behandlingTyper: ['BT-002', 'BT-004'],
    fagsakYtelseTyper: ['FP', 'SVP', 'ES'],
    sorteringTyper: [{ sorteringType: 'BEHFRIST', feltType: 'DATO' }],
    saksbehandlere: [],
    andreKriterie: {
      inkluder: [],
      ekskluder: ['TIL_BESLUTTER'],
    },
  },
] satisfies SakslisteDto[];

const OPPGAVER_TIL_BEHANDLING = [
  {
    id: 1,
    reservasjonStatus: {
      erReservert: false,
    },
    saksnummer: '46435',
    personnummer: '3433434434',
    navn: 'Sara Sahara',
    system: 'FPSAK',
    behandlingstype: 'BT-002',
    opprettetTidspunkt: '2024-11-01',
    behandlingsfrist: '2024-11-01',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '12',
    andreKriterier: ['REVURDERING_INNTEKTSMELDING'],
  },
  {
    id: 4,
    reservasjonStatus: {
      erReservert: false,
    },
    saksnummer: '43546',
    personnummer: '53343423232',
    navn: 'Petter Utvikler',
    system: 'FPSAK',
    behandlingstype: 'BT-002',
    opprettetTidspunkt: '2024-01-01',
    behandlingsfrist: '2024-01-01',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '12',
    andreKriterier: [],
  },
  {
    id: 3,
    reservasjonStatus: {
      erReservert: false,
    },
    saksnummer: '35344',
    personnummer: '34343535423',
    navn: 'Helga Tester',
    system: 'FPSAK',
    behandlingstype: 'BT-002',
    opprettetTidspunkt: '2023-04-01',
    behandlingsfrist: '2023-04-05',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '34',
    andreKriterier: [],
  },
] satisfies OppgaveDto[];

const RESERVERTE_OPPGAVER = [
  {
    id: 2,
    reservasjonStatus: {
      erReservert: true,
      reservertTilTidspunkt: '2019-08-02T00:54:25.455',
      flyttetReservasjon: {
        navn: 'Petter',
        tidspunkt: '2019-08-02T00:54:25.455',
        flyttetAvIdent: 'S123456',
        begrunnelse: 'Denne er flyttet',
      },
    },
    saksnummer: '23233',
    personnummer: '5434231232',
    navn: 'Espen Utvikler',
    system: 'FPSAK',
    behandlingstype: 'BT-002',
    opprettetTidspunkt: '2019-01-01',
    behandlingsfrist: '2019-01-01',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '2',
    andreKriterier: ['REVURDERING_INNTEKTSMELDING'],
  },
] satisfies OppgaveDto[];

const BEHANDLEDE_OPPGAVER = [
  {
    id: 1,
    personnummer: '343453534',
    navn: 'Gaute Johansen',
    saksnummer: '54343',
    reservasjonStatus: {
      erReservert: false,
    },
    oppgaveBehandlingStatus: 'UNDER_ARBEID',
    andreKriterier: [],
    behandlingId: '1',
    behandlingsfrist: '2024-01-01',
    behandlingstype: 'BT-002',
    erTilSaksbehandling: true,
    fagsakYtelseType: 'FP',
    opprettetTidspunkt: '2024-01-01',
    system: 'FPSAK',
  } satisfies OppgaveDtoMedStatus,
  {
    id: 2,
    personnummer: '334342323',
    navn: 'Olga Mortensen',
    saksnummer: '13232',
    reservasjonStatus: {
      erReservert: false,
    },
    oppgaveBehandlingStatus: 'UNDER_ARBEID',
    andreKriterier: [],
    behandlingId: '2',
    behandlingsfrist: '2024-01-01',
    behandlingstype: 'BT-002',
    erTilSaksbehandling: true,
    fagsakYtelseType: 'FP',
    opprettetTidspunkt: '2024-01-01',
    system: 'FPSAK',
  } satisfies OppgaveDtoMedStatus,
];

const meta = preview.meta({
  title: 'SaksbehandlerIndex',
  decorators: [withQueryClient],
  component: SaksbehandlerIndex,

  beforeEach({ msw }) {
    msw.use(
      http.get(LosUrl.KODEVERK_LOS, () => HttpResponse.json(alleKodeverkLos)),
      http.get(LosUrl.SAKSLISTE, () => HttpResponse.json(SAKSLISTER)),
      http.post(LosUrl.RESERVER_OPPGAVE, () =>
        HttpResponse.json({ erReservert: true, erReservertAvInnloggetBruker: true }),
      ),
      http.get(LosUrl.RESERVERTE_OPPGAVER, () => HttpResponse.json(RESERVERTE_OPPGAVER)),
      http.get(LosUrl.BEHANDLINGSKO_OPPGAVE_ANTALL, () => HttpResponse.json(100)),
      http.post(LosUrl.SØK_FAGSAK, () => HttpResponse.json([])),
      http.get(LosUrl.OPPGAVER_FOR_FAGSAKER, () => HttpResponse.json([])),
      http.get(LosUrl.OPPGAVER_TIL_BEHANDLING, t => {
        const doPolling = t.request.url.includes('oppgaveIder');
        return doPolling
          ? new HttpResponse(null, { status: 202, headers: { location: 'https://www.test.com/api/status' } })
          : new HttpResponse(null, { status: 202, headers: { location: 'https://www.test.com/api/result' } });
      }),
      http.get('https://www.test.com/api/status', () =>
        HttpResponse.json<LosAsyncPollingStatus>({
          status: 'PENDING',
          pollIntervalMillis: 100_000_000,
          message: 'Venter på prosesstask [behandlingskontroll.fortsettBehandling][id: 1000020]',
        }),
      ),
      http.get('https://www.test.com/api/result', () => HttpResponse.json(OPPGAVER_TIL_BEHANDLING)),
      http.get(LosUrl.HENT_RESERVASJONSSTATUS, () => HttpResponse.json({ erReservert: false })),
      http.get(LosUrl.TIDLIGERE_RESERVERTE, () => HttpResponse.json(BEHANDLEDE_OPPGAVER)),
      http.post(LosUrl.ENDRE_OPPGAVERESERVASJON, () => new HttpResponse(null, { status: 200 })),
      http.post(LosUrl.OPPHEV_OPPGAVERESERVASJON, () => HttpResponse.json({})),
      http.post(LosUrl.FLYTT_RESERVASJON, () => HttpResponse.json({})),
      http.get(encodeURI(LosUrl.SAKSBEHANDLER_KØ_STATISTIKK), () => HttpResponse.json([])),
      http.get(encodeURI(LosUrl.EGENPRODUKSJON), () =>
        HttpResponse.json({
          ferdigbehandletUtenTotrinn: 3,
          ferdigbehandletMedTotrinn: 3,
          påVent: 1,
          venterPåBeslutter: 2,
          returnertFraBeslutter: 1,
          besluttet: 4,
          returnertSomBeslutter: 1,
        }),
      ),
    );
  },

  parameters: {
    layout: 'fullscreen',
  },
});

export const Default = meta.story({
  args: {
    setLosErIkkeTilgjengelig: action('setLosErIkkeTilgjengelig'),
    åpneFagsak: action('åpneFagsak'),
    navAnsatt: {
      brukernavn: 'T232332',
      kanSaksbehandle: true,
      kanOppgavestyre: false,
      kanOverstyre: false,
      kanVeilede: false,
      navn: 'Test Testesen',
    } satisfies NavAnsatt,
  },
});
