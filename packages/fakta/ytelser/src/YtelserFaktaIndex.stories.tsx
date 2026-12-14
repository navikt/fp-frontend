import preview from '../.storybook/preview';
import { YtelserFaktaIndex } from './YtelserFaktaIndex';

const defaultInntektArbeidYtelse = {
  inntektsmeldinger: [
    {
      arbeidsgiverStartdato: '2019-02-02',
      arbeidsgiverReferanse: '123',
    },
    {
      arbeidsgiverStartdato: '2019-02-03',
      arbeidsgiverReferanse: '345',
    },
  ],
  relatertTilgrensendeYtelserForSøker: [
    {
      relatertYtelseNavn: 'Svangerskapspenger',
      tilgrensendeYtelserListe: [
        {
          periodeFraDato: '2019-02-03',
          periodeTilDato: '2019-02-04',
          statusNavn: 'Åpen',
          saksNummer: '12',
        },
      ],
    },
    {
      relatertYtelseNavn: 'Sykepenger',
      tilgrensendeYtelserListe: [
        {
          periodeFraDato: '2019-02-05',
          periodeTilDato: '2019-02-06',
          statusNavn: 'Løpende',
          saksNummer: '13',
        },
      ],
    },
  ],
  relatertTilgrensendeYtelserForAnnenForelder: [],
  innvilgetRelatertTilgrensendeYtelserForAnnenForelder: [],
  skalKunneLeggeTilNyeArbeidsforhold: true,
};

const meta = preview.meta({
  title: 'fakta/fakta-ytelser',
  component: YtelserFaktaIndex,
});

export const YtelserForHovedsøker = meta.story({
  args: {
    inntektArbeidYtelse: defaultInntektArbeidYtelse,
  },
});

export const YtelserForHovedsøkerOgAnnenPart = meta.story({
  args: {
    inntektArbeidYtelse: {
      ...defaultInntektArbeidYtelse,
      relatertTilgrensendeYtelserForAnnenForelder: [
        {
          relatertYtelseNavn: 'Dagpenger',
          tilgrensendeYtelserListe: [
            {
              periodeFraDato: '2020-02-03',
              periodeTilDato: '2020-02-04',
              statusNavn: 'Avsluttet',
              saksNummer: '123',
            },
          ],
        },
      ],
    },
  },
});

export const UtenTilgrensedeYtelser = meta.story({
  args: {
    inntektArbeidYtelse: {
      relatertTilgrensendeYtelserForSøker: [
        {
          relatertYtelseNavn: 'Svangerskapspenger',
          tilgrensendeYtelserListe: [],
        },
      ],
      relatertTilgrensendeYtelserForAnnenForelder: [],
      innvilgetRelatertTilgrensendeYtelserForAnnenForelder: [],
    },
  },
});

export const UtenYtelser = meta.story({
  args: {
    inntektArbeidYtelse: {
      innvilgetRelatertTilgrensendeYtelserForAnnenForelder: [],
      relatertTilgrensendeYtelserForAnnenForelder: [],
      relatertTilgrensendeYtelserForSøker: [],
    },
  },
});
