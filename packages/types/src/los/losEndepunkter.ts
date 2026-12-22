import type { SokFagsakerResponses } from '../fpsak.gen';
import type {
  AktiveOgTilgjengligeOppgaverStatistikkForKøResponses,
  EndreOppgaveReservasjonResponses,
  FlyttOppgaveReservasjonResponses,
  GetAlleBehandlingerForAvdelingResponses,
  GetAlleOppgaverForAvdelingResponses,
  GetAlleVentefristerForAvdelingResponses,
  GetAntallOppgaverForAvdelingPerDatoResponses,
  GetOppgaverPerFørsteStønadsdagMånedResponses,
  GetReserverteOppgaverResponses,
  HentAktuelleSaksbehandlereResponses,
  HentAntallOppgaverForAvdelingResponses,
  HentAntallOppgaverForSaksliste1Responses,
  HentAntallOppgaverForSakslisteResponses,
  HentAvdelingensReservasjonerResponses,
  HentAvdelingensSaksbehandlereResponses,
  HentAvdelingensSakslisterResponses,
  HentInitielleRessurserResponses,
  HentKriterieFilterResponses,
  HentOppgaverForFagsakerResponses,
  HentReservasjonResponses,
  HentSaksbehandlerGrupperResponses,
  HentSakslisterResponses,
  KøStatistikkForSakslisteResponses,
  OpphevReservasjonTilknyttetOppgaveResponses,
  OpprettNySakslisteResponses,
  OpprettSaksbehandlerGruppeResponses,
  ReserverOppgaveResponses,
  SisteReserverteResponses,
  SøkAvdelingensSaksbehandlereResponses,
} from './fplos.gen';
import type { AlleKodeverkLos } from './kodeverkAlleLos';

type Respons<Responses> = Responses[keyof Responses];

type LosEndepunkterFelles = {
  // OpenAPI-spesifikasjonen oppgir ikke responstypen
  KODEVERK_LOS: { GET: AlleKodeverkLos };
  FLYTT_RESERVASJON: { POST: Respons<FlyttOppgaveReservasjonResponses> };
  ENDRE_OPPGAVERESERVASJON: { POST: Respons<EndreOppgaveReservasjonResponses> };
};

type LosEndepunkterSaksbehandler = {
  SØK_FAGSAK: { POST: Respons<SokFagsakerResponses> };
  SAKSBEHANDLER_KØ_STATISTIKK: { GET: Respons<KøStatistikkForSakslisteResponses> };
  SAKSLISTE: { GET: Respons<HentSakslisterResponses> };
  RESERVERTE_OPPGAVER: { GET: Respons<GetReserverteOppgaverResponses> };
  TIDLIGERE_RESERVERTE: { GET: Respons<SisteReserverteResponses> };
  RESERVER_OPPGAVE: { POST: Respons<ReserverOppgaveResponses> };
  OPPGAVER_FOR_FAGSAKER: { GET: Respons<HentOppgaverForFagsakerResponses> };
  HENT_RESERVASJONSSTATUS: { GET: Respons<HentReservasjonResponses> };
  OPPHEV_OPPGAVERESERVASJON: { POST: Respons<OpphevReservasjonTilknyttetOppgaveResponses> | null };
  BEHANDLINGSKO_OPPGAVE_ANTALL: { GET: Respons<HentAntallOppgaverForSaksliste1Responses> };
  // Svarer 202 uten innhold, med lenke til polling i location-headeren
  OPPGAVER_TIL_BEHANDLING: { GET: null };
  HENT_AKTUELLE_SAKSBEHANDLERE: { GET: Respons<HentAktuelleSaksbehandlereResponses> };
};

type LosEndepunkterAvdelingsleder = {
  KODEVERK_KRITERIE_FILTER: { GET: Respons<HentKriterieFilterResponses> };
  INIT_FETCH: { GET: Respons<HentInitielleRessurserResponses> };
  SAKSBEHANDLERE_FOR_AVDELING: { GET: Respons<HentAvdelingensSaksbehandlereResponses> };
  OPPGAVE_AVDELING_ANTALL: { GET: Respons<HentAntallOppgaverForAvdelingResponses> };
  SAKSLISTER_FOR_AVDELING: { GET: Respons<HentAvdelingensSakslisterResponses> };
  OPPRETT_NY_SAKSLISTE: { POST: Respons<OpprettNySakslisteResponses> };
  ENDRE_EKSISTERENDE_SAKSLISTE: { POST: null };
  OPPGAVE_ANTALL: { GET: Respons<HentAntallOppgaverForSakslisteResponses> };
  LAGRE_SAKSLISTE_SAKSBEHANDLER: { POST: null };
  HENT_OPPGAVER_FOR_AVDELING: { GET: Respons<GetAlleOppgaverForAvdelingResponses> };
  HENT_OPPGAVER_PER_DATO: { GET: Respons<GetAntallOppgaverForAvdelingPerDatoResponses> };
  HENT_OPPGAVER_APNE_ELLER_PA_VENT: { GET: Respons<GetAlleBehandlingerForAvdelingResponses> };
  HENT_BEHANDLINGER_FRISTUTLOP: { GET: Respons<GetAlleVentefristerForAvdelingResponses> };
  HENT_OPPGAVER_PER_FORSTE_STONADSDAG_MND: { GET: Respons<GetOppgaverPerFørsteStønadsdagMånedResponses> };
  RESERVASJONER_FOR_AVDELING: { GET: Respons<HentAvdelingensReservasjonerResponses> };
  SLETT_SAKSLISTE: { POST: null };
  HENT_GRUPPER: { GET: Respons<HentSaksbehandlerGrupperResponses> };
  OPPRETT_GRUPPE: { POST: Respons<OpprettSaksbehandlerGruppeResponses> };
  LEGG_SAKSBEHANDLER_TIL_GRUPPE: { POST: null };
  FJERN_SAKSBEHANDLER_FRA_GRUPPE: { POST: null };
  ENDRE_GRUPPENAVN: { POST: null };
  SLETT_GRUPPE: { POST: null };
  AVDELINGSLEDER_OPPHEVER_RESERVASJON: { POST: null };
  SLETT_SAKSBEHANDLER: { POST: null };
  // Svarer 204 når saksbehandleren ikke finnes
  SAKSBEHANDLER_SOK: { POST: Respons<SøkAvdelingensSaksbehandlereResponses> | null };
  OPPRETT_NY_SAKSBEHANDLER: { POST: null };
  OPPGAVE_FILTER_STATISTIKK: { GET: Respons<AktiveOgTilgjengligeOppgaverStatistikkForKøResponses> };
};

/** Responstype per endepunkt i LOS. Nøklene er de samme som i `LosUrl`. */
export type LosEndepunkter = LosEndepunkterFelles & LosEndepunkterSaksbehandler & LosEndepunkterAvdelingsleder;
