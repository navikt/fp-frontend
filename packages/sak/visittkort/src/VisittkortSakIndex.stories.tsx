import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import dayjs from 'dayjs';

import type { Person } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { VisittkortSakIndex } from './VisittkortSakIndex';

const fagsakPersonFar: Person = {
  navn: 'Espen Utvikler',
  fødselsdato: '1979-01-01',

  fødselsnummer: '12345678910',
  kjønn: 'M',
  aktørId: '234',

  språkkode: 'NB',
};

const fagsakPersonMor: Person = {
  navn: 'Klara Ku',
  fødselsdato: '1980-01-01',

  fødselsnummer: '65656578787',
  kjønn: 'K',
  aktørId: 'test',

  språkkode: 'NB',
};

const meta = preview.meta({
  title: 'sak/sak-visittkort',
  component: VisittkortSakIndex,
});

export const UtenAnnenPart = meta.story({
  args: {
    erMor: false,
    bruker: fagsakPersonFar,
  },
});

export const PersonopplysningerForBeggeParter = meta.story({
  args: {
    erMor: false,
    bruker: fagsakPersonFar,
    annenPart: fagsakPersonMor,
    lenkeTilAnnenPart: 'testlenke til annen part',
  },
});

export const PersonopplysningerForBeggeParterMedLangtNavn = meta.story({
  args: {
    erMor: false,
    annenPart: { ...fagsakPersonMor, navn: 'Klara Kuuuuuuuuuuu' },
    bruker: {
      ...fagsakPersonFar,
      navn: 'Espen Utvikler Utvikler Utvikler Utvikler Utvikler Utvikler Utvikler Utvikler Utvikler',
    },
    lenkeTilAnnenPart: 'testlenke til annen part',
  },
});

export const MedDiskresjonskodeOgDødAnnenpart = meta.story({
  args: {
    erMor: false,
    bruker: { ...fagsakPersonFar, diskresjonskode: 'SPSF' },
    annenPart: { ...fagsakPersonMor, dødsdato: '2024-02-01' },
    lenkeTilAnnenPart: 'testlenke til annen part',
  },
});

export const ForAnnenPartDerAktørIdErUkjent = meta.story({
  args: {
    erMor: true,
    bruker: fagsakPersonMor,
    annenPart: { ...fagsakPersonFar, aktørId: undefined },
    lenkeTilAnnenPart: 'testlenke til annen part',
  },
});

export const MedVergeOgBrukerUnder18 = meta.story({
  args: {
    harVergeIÅpenBehandling: true,
    bruker: { ...fagsakPersonMor, fødselsdato: dayjs().subtract(17, 'years').format(ISO_DATE_FORMAT) },
  },
});

export const FarSomSøkerMedVergeOgMorSomAnnenPart = meta.story({
  args: {
    erMor: false,
    harVergeIÅpenBehandling: true,
    bruker: fagsakPersonFar,
    annenPart: fagsakPersonMor,
    lenkeTilAnnenPart: 'testlenke til annen part',
  },
});

export const FamilieMedFødtBarn = meta.story({
  args: {
    erMor: true,
    bruker: fagsakPersonMor,
    familiehendelse: {
      hendelseType: 'FODSL',
      hendelseDato: '2020-01-21',
      dødfødsel: false,
      antallBarn: 1,
    },
  },
});

export const FamilieMedDødfødtBarn = meta.story({
  args: {
    erMor: true,
    bruker: fagsakPersonMor,
    familiehendelse: {
      hendelseType: 'FODSL',
      hendelseDato: '2020-01-21',
      dødfødsel: true,
      antallBarn: 1,
    },
  },
});

export const FamilieMedTermin = meta.story({
  args: {
    erMor: true,
    bruker: fagsakPersonMor,
    familiehendelse: {
      hendelseType: 'TERM',
      hendelseDato: '2020-01-21',
      dødfødsel: false,
      antallBarn: 1,
    },
  },
});

export const FamilieMedOmsorgovertakelse = meta.story({
  args: {
    erMor: true,
    bruker: fagsakPersonMor,
    familiehendelse: {
      hendelseType: 'OMSRGO',
      hendelseDato: '2020-01-21',
      dødfødsel: false,
      antallBarn: 1,
    },
  },
});

export const FamilieMedAdopsjon = meta.story({
  args: {
    erMor: true,
    bruker: fagsakPersonMor,
    familiehendelse: {
      hendelseType: 'ADPSJN',
      hendelseDato: '2020-01-21',
      dødfødsel: false,
      antallBarn: 2,
    },
  },
});
