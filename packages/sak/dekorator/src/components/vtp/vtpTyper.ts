/** Typer for VTP sitt endepunkt `GET /rest/api/testscenarios/v2/scenarioer` (kun lokalt). */

export type VtpMerkelapp = {
  tekst: string;
  avvik: boolean;
};

export type VtpPerson = {
  fnr: string;
  aktørId: string;
  navn?: string | null;
  beskrivelse: string;
  merkelapper: VtpMerkelapp[];
};

export type VtpScenario = {
  innloggbare: VtpPerson[];
  øvrige: VtpPerson[];
};

export type VtpLenker = {
  tilPerson?: (aktørId: string) => string;
};
