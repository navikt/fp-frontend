import { dateFormat } from '@navikt/ft-utils';
import dayjs from 'dayjs';

import type { VtpArbeidsforhold, VtpPerson } from './vtpTyper';

export type Merkelapp = { tekst: string; avvik: boolean };

const PERSONSTATUS: Record<string, string> = {
  UTVA: 'Utvandret',
  DØD: 'Død',
  FOSV: 'Forsvunnet',
  UTPE: 'Utgått person',
  UREG: 'Uregistrert',
  ADNR: 'D-nummer',
  ABNR: 'Aktivt BNR',
  UTAN: 'Uten fast bopel',
  FØDR: 'Fødselsregistrert',
  UFUL: 'Ufullstendig fødselsnr',
};

const NORGE = 'NOR';

const dato = (verdi?: string | null) => (verdi ? dateFormat(verdi) : '');

const periode = (fom?: string | null, tom?: string | null) => (fom || tom ? `${dato(fom)}–${dato(tom)}` : '');

const lesbar = (verdi: string) => verdi.toLowerCase().replaceAll('_', ' ');

const ytelse = (type?: string | null) => {
  if (!type) {
    return 'Ytelse';
  }
  if (type.length <= 3) {
    return type;
  }
  const tekst = lesbar(type);
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
};

const arbeidsforhold = (a: VtpArbeidsforhold, idag: dayjs.Dayjs) => {
  const prefiks =
    {
      FRILANSER_OPPDRAGSTAKER_MED_MER: 'Frilans: ',
      MARITIMT_ARBEIDSFORHOLD: 'Maritimt: ',
      FORENKLET_OPPGJØRSORDNING: 'Forenklet oppgjør: ',
    }[a.type ?? ''] ?? '';
  let tekst = `${prefiks}${a.arbeidsgiver ?? 'ukjent'}`;
  if (a.stillingsprosent !== null && a.stillingsprosent !== undefined) {
    tekst += ` ${a.stillingsprosent} %`;
  }
  if (a.tom && dayjs(a.tom).isBefore(idag, 'day')) {
    tekst += ` (avsluttet ${dato(a.tom)})`;
  } else if (a.fom && dayjs(a.fom).isAfter(idag, 'day')) {
    tekst += ` (starter ${dato(a.fom)})`;
  }
  if (a.gjeldendePermisjon) {
    tekst += ` – ${lesbar(a.gjeldendePermisjon)}`;
  }
  return tekst;
};

export const alder = (fødselsdato: string, idag: dayjs.Dayjs) => {
  const født = dayjs(fødselsdato);
  const år = idag.diff(født, 'year');
  if (år >= 2) {
    return `${år} år`;
  }
  const måneder = idag.diff(født, 'month');
  return måneder > 0 ? `${måneder} mnd` : `${idag.diff(født, 'day')} dager`;
};

export const visningsnavn = (p: VtpPerson) => (p.navn?.trim() ? p.navn : p.fnr);

/** Kort beskrivelse av personen: rolle, kjønn, alder og sivilstand. */
export const personMeta = (p: VtpPerson, idag: dayjs.Dayjs): string[] => {
  const meta: string[] = [];
  if (p.rolle) {
    meta.push(p.rolle);
  }
  if (p.kjønn) {
    meta.push(p.kjønn);
  }
  if (p.fødselsdato) {
    meta.push(`født ${dato(p.fødselsdato)} (${idag.diff(dayjs(p.fødselsdato), 'year')} år)`);
  }
  if (p.sivilstand && p.sivilstand !== 'UOPPGITT') {
    meta.push(lesbar(p.sivilstand));
  }
  return meta;
};

/** Beskrivelse av barn/øvrige i scenarioet, f.eks. "BARN, født 01.01.2025 (5 mnd)" eller "ufødt, termin …". */
export const øvrigPersonMeta = (p: VtpPerson, idag: dayjs.Dayjs): string => {
  const detaljer: string[] = [];
  if (p.rolle) {
    detaljer.push(p.rolle);
  }
  if (p.fødselsdato && dayjs(p.fødselsdato).isAfter(idag, 'day')) {
    detaljer.push(`ufødt, termin ${dato(p.fødselsdato)}`);
  } else if (p.fødselsdato) {
    detaljer.push(`født ${dato(p.fødselsdato)} (${alder(p.fødselsdato, idag)})`);
  }
  if (p.dødsdato) {
    detaljer.push(`død ${dato(p.dødsdato)}`);
  }
  return detaljer.join(', ');
};

/**
 * Merkelapper med avvik først (kode 6/7, skjermet, død, utland, MEDL), deretter arbeid/inntekt og relasjoner
 * som peker ut av scenarioet. Relasjoner innad i scenarioet er implisitt gjennom grupperingen.
 */
export const merkelapper = (p: VtpPerson, iScenarioet: Set<string>, idag: dayjs.Dayjs): Merkelapp[] => {
  const lapper: Merkelapp[] = [];
  const avvik = (tekst: string) => lapper.push({ tekst, avvik: true });
  const vanlig = (tekst: string) => lapper.push({ tekst, avvik: false });

  if (p.adressebeskyttelse === 'STRENGT_FORTROLIG') {
    avvik('Kode 6');
  } else if (p.adressebeskyttelse === 'FORTROLIG') {
    avvik('Kode 7');
  }
  if (p.erSkjermet) {
    avvik('Skjermet / egen ansatt');
  }
  if (p.dødsdato) {
    avvik(`Død ${dato(p.dødsdato)}`);
  }
  if (p.personstatus && p.personstatus !== 'BOSA' && !(p.personstatus === 'DØD' && p.dødsdato)) {
    avvik(PERSONSTATUS[p.personstatus] ?? `Personstatus ${p.personstatus}`);
  }
  if (p.bostedsland && p.bostedsland !== NORGE) {
    avvik(`Bosatt i ${p.bostedsland}`);
  }
  p.statsborgerskap.filter(land => land !== NORGE).forEach(land => avvik(`Statsborger ${land}`));
  p.medlemskapsunntak.forEach(m => avvik(`MEDL-unntak ${m.land ?? 'ukjent'} ${periode(m.fom, m.tom)}`.trim()));

  p.arbeidsforhold.forEach(a => vanlig(arbeidsforhold(a, idag)));
  p.næringer.forEach(n => vanlig(`Selvstendig næringsdrivende: ${n.navn ?? n.orgnummer ?? 'ukjent'}`));
  if (p.arbeidsforhold.length === 0 && p.næringer.length === 0) {
    vanlig('Ingen arbeidsforhold');
  }
  p.ytelser.forEach(y => vanlig(`${ytelse(y.type)} ${periode(y.fom, y.tom)}`.trim()));

  p.relasjoner.filter(r => !iScenarioet.has(r.fnr)).forEach(r => vanlig(`${r.relasjon}: ${r.navn ?? r.fnr}`));
  return lapper;
};

const søkbarTekst = (p: VtpPerson) => [p.navn, p.fnr, p.aktørId, ...(p.saksnummer ?? [])].join(' ').toLowerCase();

export const filtrerScenarioer = <T extends { innloggbare: VtpPerson[]; øvrige: VtpPerson[] }>(
  scenarioer: T[],
  søk: string,
): T[] => {
  const ord = søk.trim().toLowerCase();
  if (!ord) {
    return scenarioer;
  }
  return scenarioer.filter(s => [...s.innloggbare, ...s.øvrige].some(p => søkbarTekst(p).includes(ord)));
};
