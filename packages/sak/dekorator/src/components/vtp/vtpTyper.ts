/** Typer for VTP sitt endepunkt `GET /rest/api/testscenarios/v2/scenarioer` (kun lokalt). */

export type VtpRelasjon = {
  relasjon: string;
  fnr: string;
  navn?: string | null;
};

export type VtpArbeidsforhold = {
  arbeidsgiver?: string | null;
  arbeidsgiverIdent?: string | null;
  type?: string | null;
  fom?: string | null;
  tom?: string | null;
  stillingsprosent?: number | null;
  gjeldendePermisjon?: string | null;
};

export type VtpNæring = {
  orgnummer?: string | null;
  navn?: string | null;
  næring?: string | null;
};

export type VtpYtelse = {
  type?: string | null;
  fom?: string | null;
  tom?: string | null;
};

export type VtpMedlemskapsunntak = {
  land?: string | null;
  dekning?: string | null;
  fom?: string | null;
  tom?: string | null;
};

export type VtpPerson = {
  fnr: string;
  aktørId?: string | null;
  navn?: string | null;
  kjønn?: string | null;
  fødselsdato?: string | null;
  dødsdato?: string | null;
  rolle?: string | null;
  adressebeskyttelse?: string | null;
  erSkjermet: boolean;
  sivilstand?: string | null;
  personstatus?: string | null;
  bostedsland?: string | null;
  statsborgerskap: string[];
  arbeidsforhold: VtpArbeidsforhold[];
  næringer: VtpNæring[];
  ytelser: VtpYtelse[];
  medlemskapsunntak: VtpMedlemskapsunntak[];
  relasjoner: VtpRelasjon[];
  saksnummer?: string[];
};

export type VtpScenario = {
  innloggbare: VtpPerson[];
  øvrige: VtpPerson[];
};

export type VtpLenker = {
  tilSak?: (saksnummer: string) => string;
  tilPerson?: (aktørId: string) => string;
};
