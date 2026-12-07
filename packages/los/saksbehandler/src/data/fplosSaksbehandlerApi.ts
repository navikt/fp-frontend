import { queryOptions } from '@tanstack/react-query';
import ky from 'ky';

import { LosUrlFelles } from '@navikt/fp-los-felles';
import type {
  FagsakEnkel,
  KøStatistikkDto,
  OppgaveDto,
  OppgaveDtoMedStatus,
  OppgaveIdDto,
  OppgaveIderDto,
  ReservasjonStatusDto,
  SaknummerIderDto,
  SaksbehandlerDto,
  SakslisteDto,
} from '@navikt/fp-types';

export { losKodeverkOptions, flyttReservasjon } from '@navikt/fp-los-felles';

export type EgenproduksjonDto = {
  ferdigbehandletUtenTotrinn: number;
  ferdigbehandletMedTotrinn: number;
  påVent: number;
  venterPåBeslutter: number;
  returnertFraBeslutter: number;
  besluttet: number;
  returnertSomBeslutter: number;
};

const kyExtended = ky.extend({
  retry: 0,
  timeout: 15_000,
  hooks: {
    beforeRequest: [
      ({ request }) => {
        const navCallId = `CallId_${Date.now()}_${Math.floor(Math.random() * 1_000_000_000)}`;
        request.headers.set('Nav-Callid', navCallId);
      },
    ],
  },
});

//MÅ være en gyldig URL for at KY skal fungere i test
const isTest = import.meta.env.MODE === 'test';
const wrapUrl = (url: string) => (isTest ? `https://www.test.com${url}` : url);

export const LosUrl = {
  ...LosUrlFelles,
  SØK_FAGSAK: wrapUrl('/fpsak/api/fagsak/sok'),
  SAKSBEHANDLER_KØ_STATISTIKK: wrapUrl('/fplos/api/saksbehandler/nøkkeltall/statistikk-oppgave-filter'),
  EGENPRODUKSJON: wrapUrl('/fplos/api/saksbehandler/nøkkeltall/egenproduksjon'),
  SAKSLISTE: wrapUrl('/fplos/api/saksbehandler/saksliste'),
  RESERVERTE_OPPGAVER: wrapUrl('/fplos/api/reservasjon/reserverte-oppgaver'),
  TIDLIGERE_RESERVERTE: wrapUrl('/fplos/api/reservasjon/tidligere-reserverte'),
  RESERVER_OPPGAVE: wrapUrl('/fplos/api/reservasjon/reserver'),
  OPPGAVER_FOR_FAGSAKER: wrapUrl('/fplos/api/saksbehandler/oppgaver/oppgaver-for-fagsaker'),
  HENT_RESERVASJONSSTATUS: wrapUrl('/fplos/api/reservasjon/reservasjon-status'),
  OPPHEV_OPPGAVERESERVASJON: wrapUrl('/fplos/api/reservasjon/opphev-reservasjon'),
  BEHANDLINGSKO_OPPGAVE_ANTALL: wrapUrl('/fplos/api/saksbehandler/oppgaver/antall'),
  OPPGAVER_TIL_BEHANDLING: wrapUrl('/fplos/api/saksbehandler/oppgaver'),
  HENT_AKTUELLE_SAKSBEHANDLERE: wrapUrl('/fplos/api/reservasjon/hent-aktuelle-saksbehandlere'),
};

export const getBehandlingskøOppgaveAntall = (sakslisteId: number) =>
  kyExtended.get(LosUrl.BEHANDLINGSKO_OPPGAVE_ANTALL, { searchParams: { sakslisteId } }).json<number>();

export const getReservasjonsstatus = (oppgaveId: number) =>
  kyExtended.get(LosUrl.HENT_RESERVASJONSSTATUS, { searchParams: { oppgaveId } }).json<ReservasjonStatusDto>();

export const getOppgaverTilBehandling = (sakslisteId: number, oppgaveIder?: OppgaveIderDto['oppgaveIder']) =>
  kyExtended.get<OppgaveDto[]>(LosUrl.OPPGAVER_TIL_BEHANDLING, {
    searchParams: oppgaveIder
      ? {
          sakslisteId,
          oppgaveIder,
        }
      : { sakslisteId },
  });

export const doGetRequest = <T>(url: string) => kyExtended.get(url).json<T>();

export const getOppgaverForFagsaker = (saksnummer: string[]) =>
  kyExtended
    .get(LosUrl.OPPGAVER_FOR_FAGSAKER, {
      searchParams: { saksnummerListe: saksnummer.join(',') } satisfies SaknummerIderDto,
    })
    .json<OppgaveDto[]>();

export const oppgaverForFagsakerOptions = (saksnummer: string[]) =>
  queryOptions({
    queryKey: [LosUrl.OPPGAVER_FOR_FAGSAKER, saksnummer],
    queryFn: () => getOppgaverForFagsaker(saksnummer),
    staleTime: Infinity,
  });

export const saksbehandlerKøStatistikkOptions = (sakslisteId: number) =>
  queryOptions({
    queryKey: [LosUrl.SAKSBEHANDLER_KØ_STATISTIKK, sakslisteId],
    queryFn: () =>
      kyExtended.get(LosUrl.SAKSBEHANDLER_KØ_STATISTIKK, { searchParams: { sakslisteId } }).json<KøStatistikkDto[]>(),
  });

export const egenproduksjonOptions = () =>
  queryOptions({
    queryKey: [LosUrl.EGENPRODUKSJON],
    queryFn: () => kyExtended.get(LosUrl.EGENPRODUKSJON).json<EgenproduksjonDto>(),
  });

export const sakslisteOptions = () =>
  queryOptions({
    queryKey: [LosUrl.SAKSLISTE],
    queryFn: () => kyExtended.get(LosUrl.SAKSLISTE).json<SakslisteDto[]>(),
  });

export const reserverteOppgaverOptions = () =>
  queryOptions({
    queryKey: [LosUrl.RESERVERTE_OPPGAVER],
    queryFn: () => kyExtended.get(LosUrl.RESERVERTE_OPPGAVER).json<OppgaveDto[]>(),
  });

export const behandlendeOppgaverOptions = (kunAktive: boolean) =>
  queryOptions({
    queryKey: [LosUrl.TIDLIGERE_RESERVERTE, kunAktive],
    queryFn: () =>
      kyExtended
        .get(LosUrl.TIDLIGERE_RESERVERTE, { searchParams: { kunAktive: kunAktive } })
        .json<OppgaveDtoMedStatus[]>(),
  });

export const hentAktuelleSaksbehandlere = (oppgaveId: number, skalKjøres: boolean) =>
  queryOptions({
    queryKey: [LosUrl.HENT_AKTUELLE_SAKSBEHANDLERE, oppgaveId],
    queryFn: () =>
      kyExtended
        .get(LosUrl.HENT_AKTUELLE_SAKSBEHANDLERE, {
          searchParams: {
            oppgaveId: oppgaveId,
          },
        })
        .json<SaksbehandlerDto[]>(),
    staleTime: Infinity,
    enabled: skalKjøres,
  });

export const søkFagsakPost = (searchString: string, skalReservere: boolean) =>
  kyExtended.post(LosUrl.SØK_FAGSAK, { json: { searchString, skalReservere } }).json<FagsakEnkel[]>();

export const opphevReservasjon = (oppgaveId: number) =>
  kyExtended.post(LosUrl.OPPHEV_OPPGAVERESERVASJON, { json: { oppgaveId } satisfies OppgaveIdDto });

export const reserverOppgavePost = (oppgaveId: number) =>
  kyExtended.post(LosUrl.RESERVER_OPPGAVE, { json: { oppgaveId } satisfies OppgaveIdDto }).json<ReservasjonStatusDto>();
