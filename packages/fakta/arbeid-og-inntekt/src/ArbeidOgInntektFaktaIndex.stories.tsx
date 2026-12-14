import { type ComponentProps } from 'react';

import { action } from 'storybook/actions';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagArbeidsgiver,
  lagPrivatArbeidsgiver,
  type PanelDataArgs,
  promiseAction,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import { type Arbeidsforhold } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { ArbeidOgInntektFaktaIndex } from './ArbeidOgInntektFaktaIndex';

const MANUELT_ORG_NR = '342352362';

const fellesInntektsmeldingFelter = {
  innsendingstidspunkt: '2021-12-06T00:00:00',
  kildeSystem: 'Altinn',
  bortfalteNaturalytelser: [],
  refusjonsperioder: [],
  innsendingsårsak: 'NY' as const,
  behandlingsIdeer: [],
  tilknyttedeBehandlingIder: [],
  aktiveNaturalytelser: [],
};

const defaultAksjonspunkt = lagAksjonspunkt(AksjonspunktKode.VURDER_ARBEIDSFORHOLD_INNTEKTSMELDING);

const defaultArbeidsforhold = {
  arbeidsgiverIdent: MANUELT_ORG_NR,
  fom: '2019-12-06',
  stillingsprosent: 100,
  tom: '2022-12-31',
  permisjoner: [],
} satisfies Arbeidsforhold;

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof ArbeidOgInntektFaktaIndex> }>().meta({
  title: 'fakta/fakta-arbeid-og-inntekter',
  component: ArbeidOgInntektFaktaIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    arbeidsgiverOpplysningerPerId: {
      910_909_090: lagArbeidsgiver('910909090', 'Autoservice AS'),
      910_909_088: lagArbeidsgiver('910909088', 'BEDRIFT AS'),
      910_909_092: lagArbeidsgiver('910909092', 'DNB'),
      947_064_649: lagArbeidsgiver('947064649', 'SJOKKERENDE ELEKTRIKER'),
      972_674_818: lagArbeidsgiver('972674818', 'PENGELØS SPAREBANK'),
      [MANUELT_ORG_NR]: lagArbeidsgiver(MANUELT_ORG_NR, 'Lagt til av saksbehandler'),
    },
    lagreVurdering: promiseAction('onLagreVurdering'),
    registrerArbeidsforhold: promiseAction('onRegistrerArbeidsforhold'),
    åpneForNyVurdering: action('onÅpneForNyVurdering'),
    settBehandlingPåVentCallback: promiseAction('onSettBehandlingPåVentCallback'),
    erOverstyrer: false,
  },
  render: args => <ArbeidOgInntektFaktaIndex {...args} />,
});

export const InnhentInntektsmelding = meta.story({
  args: {
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75c',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-12-06',
          tom: '9999-12-31',
          stillingsprosent: 100,
          årsak: 'MANGLENDE_INNTEKTSMELDING',
          permisjonOgMangel: {
            permisjonFom: '2022-10-01',
            permisjonTom: '2022-12-01',
            type: 'VELFERDSPERMISJON',
          },
        },
      ],
      inntektsmeldinger: [],
      inntekter: [
        {
          arbeidsgiverIdent: '910909088',
          inntekter: [
            {
              beløp: 40_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
            {
              beløp: 41_000,
              fom: '2021-07-01',
              tom: '2021-07-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-08-01',
              tom: '2020-08-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-09-01',
              tom: '2020-09-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2021-11-01',
              tom: '2021-11-30',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const InnhentInntektsmeldingDerEnIkkeHarInntekterFraAAregisteret = meta.story({
  args: {
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75c',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-12-06',
          tom: '9999-12-31',
          stillingsprosent: 100,
          årsak: 'MANGLENDE_INNTEKTSMELDING',
        },
      ],
      inntektsmeldinger: [],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const InnhentInntektsmeldingDerBehandlingErAvsluttet = meta.story({
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.VURDER_ARBEIDSFORHOLD_INNTEKTSMELDING, { status: 'UTFO' }),
    ],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-12-06',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75c',
          stillingsprosent: 100,
          tom: '9999-12-31',
          årsak: 'MANGLENDE_INNTEKTSMELDING',
          saksbehandlersVurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_INNTEKTSMELDING',
          begrunnelse: 'Vil innehente inntektsmelding fordi...',
        },
      ],
      inntektsmeldinger: [],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
    isReadOnly: true,
  },
});

export const AvklarManglendeArbeidsforhold = meta.story({
  args: {
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      arbeidsforhold: [],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          inntektPrMnd: 30_000,

          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          journalpostId: '1',
          dokumentId: '2',
          mottattDato: '2021-12-06',
          årsak: 'INNTEKTSMELDING_UTEN_ARBEIDSFORHOLD',
        },
      ],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const AvklarManglendeArbeidsforholdDerBehandlingErAvsluttet = meta.story({
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.VURDER_ARBEIDSFORHOLD_INNTEKTSMELDING, { status: 'UTFO' }),
    ],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2021-10-06',
          tom: '2021-12-12',
          stillingsprosent: 100,
          saksbehandlersVurdering: 'OPPRETT_BASERT_PÅ_INNTEKTSMELDING',
          begrunnelse: 'Jeg opprettet arbeidsforhold fordi...',
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-12-06',

          journalpostId: '1',
          dokumentId: '2',
          årsak: 'INNTEKTSMELDING_UTEN_ARBEIDSFORHOLD',
        },
      ],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
    isReadOnly: true,
  },
});

export const AvklarManglendeOpplysningerDerAksjonspunktErBekreftetOgTilbakehoppMulig = meta.story({
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.VURDER_ARBEIDSFORHOLD_INNTEKTSMELDING, { status: 'UTFO' }),
    ],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2021-10-06',
          tom: '2021-12-12',
          stillingsprosent: 100,
          saksbehandlersVurdering: 'OPPRETT_BASERT_PÅ_INNTEKTSMELDING',
          begrunnelse: 'Jeg opprettet arbeidsforhold fordi...',
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-12-06',

          journalpostId: '1',
          dokumentId: '2',
          årsak: 'INNTEKTSMELDING_UTEN_ARBEIDSFORHOLD',
        },
      ],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
    isReadOnly: false,
    erOverstyrer: true,
  },
});

export const IngenAksjonspunktMenTilbakehoppMuligForOverstyrer = meta.story({
  args: {
    aksjonspunkterForPanel: [],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2021-10-06',
          tom: '2021-12-12',
          stillingsprosent: 100,
          saksbehandlersVurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_INNTEKTSMELDING',
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-12-06',

          journalpostId: '1',
          dokumentId: '2',
        },
      ],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
    isReadOnly: false,
    erOverstyrer: true,
  },
});

export const SkalKunneLeggeTilNyttArbeidsforholdNårIngenArbeidsforholdEllerInntektsmeldingerFinnesOgEnHarReåpnetOgEnErOverstyrer =
  meta.story({
    args: {
      aksjonspunkterForPanel: [defaultAksjonspunkt],
      arbeidOgInntekt: {
        arbeidsforhold: [],
        inntektsmeldinger: [],
        inntekter: [],
        skjæringstidspunkt: '2021-11-10',
      },
      erOverstyrer: true,
    },
  });

export const SkalIkkeKunneLeggeTilNyttArbeidsforholdNårIngenArbeidsforholdEllerInntektsmeldingerFinnesOgEnIkkeErOverstyrer =
  meta.story({
    args: {
      arbeidOgInntekt: {
        arbeidsforhold: [],
        inntektsmeldinger: [],
        inntekter: [],
        skjæringstidspunkt: '2021-11-10',
      },
    },
  });

export const ArbeidsforholdErManueltLagtTilOgLagretOgReåpnet = meta.story({
  args: {
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: MANUELT_ORG_NR,
          fom: '2019-12-06',
          stillingsprosent: 100,
          tom: '2022-12-31',
          begrunnelse: 'Dette er en begrunnelse',
          saksbehandlersVurdering: 'MANUELT_OPPRETTET_AV_SAKSBEHANDLER',
        },
      ],
      inntektsmeldinger: [],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
    erOverstyrer: true,
  },
});

export const ArbeidsforholdErManueltLagtTilOgBehandlingErAvsluttet = meta.story({
  args: {
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: MANUELT_ORG_NR,
          fom: '2019-12-06',
          stillingsprosent: 100,
          tom: '2022-12-31',
          begrunnelse: 'Dette er en begrunnelse',
          saksbehandlersVurdering: 'MANUELT_OPPRETTET_AV_SAKSBEHANDLER',
        },
      ],
      inntektsmeldinger: [],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
    erOverstyrer: true,
    isReadOnly: true,
  },
});

export const ArbeidsforholdErOK = meta.story({
  args: {
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-12-06',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          stillingsprosent: 100,
          tom: '9999-12-31',
          permisjonOgMangel: {
            permisjonFom: '2022-10-01',
            permisjonTom: '2022-12-01',
            type: 'VELFERDSPERMISJON',
          },
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-12-06',
          refusjonPrMnd: 20_000,
          journalpostId: '1',
          dokumentId: '2',
        },
      ],
      inntekter: [
        {
          arbeidsgiverIdent: '910909088',
          inntekter: [
            {
              beløp: 40_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-07-01',
              tom: '2020-07-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-08-01',
              tom: '2020-08-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-09-01',
              tom: '2020-09-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2021-11-01',
              tom: '2021-11-30',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const ArbeidsforholdErOKDerDetErToArbeidsforholdFraSammeVirksomhet = meta.story({
  args: {
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-12-06',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          stillingsprosent: 100,
          tom: '9999-12-31',
        },
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-002',
          fom: '2021-12-01',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa85',
          stillingsprosent: 80,
          tom: '9999-12-31',
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-12-06',
          refusjonPrMnd: 20_000,
          journalpostId: '1',
          dokumentId: '2',
        },
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-002',
          inntektPrMnd: 10_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa85',
          kontaktpersonNavn: 'Espen Utvikler',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-11-06',
          journalpostId: '1',
          dokumentId: '2',
        },
      ],
      inntekter: [
        {
          arbeidsgiverIdent: '910909088',
          inntekter: [
            {
              beløp: 40_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-07-01',
              tom: '2020-07-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-08-01',
              tom: '2020-08-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-09-01',
              tom: '2020-09-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2021-11-01',
              tom: '2021-11-30',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const FlereArbeidsforholdOgInntekstemeldinger = meta.story({
  args: {
    erOverstyrer: true,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-12-06',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          stillingsprosent: 100,
          tom: '9999-12-31',
        },
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909090',
          eksternArbeidsforholdId: 'ARB001-002',
          fom: '2019-06-06',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75d',
          stillingsprosent: 80,
          tom: '2021-12-31',
          årsak: 'MANGLENDE_INNTEKTSMELDING',
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-12-06',
          refusjonPrMnd: 20_000,
          journalpostId: '1',
          dokumentId: '2',
        },
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909092',

          inntektPrMnd: 10_000,

          kontaktpersonNavn: 'Espen Utvikler',
          kontaktpersonNummer: '55599999',
          mottattDato: '2021-12-06',
          refusjonPrMnd: 5000,
          journalpostId: '1',
          dokumentId: '2',
          årsak: 'INNTEKTSMELDING_UTEN_ARBEIDSFORHOLD',
        },
      ],
      inntekter: [
        {
          arbeidsgiverIdent: '910909088',
          inntekter: [
            {
              beløp: 40_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-07-01',
              tom: '2020-07-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-08-01',
              tom: '2020-08-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-09-01',
              tom: '2020-09-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2021-11-01',
              tom: '2021-11-30',
              type: 'LØNN',
            },
          ],
        },
        {
          arbeidsgiverIdent: '910909090',
          inntekter: [
            {
              beløp: 30_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
            {
              beløp: 31_000,
              fom: '2021-07-01',
              tom: '2021-07-31',
              type: 'LØNN',
            },
            {
              beløp: 30_000,
              fom: '2020-08-01',
              tom: '2020-08-31',
              type: 'LØNN',
            },
            {
              beløp: 30_000,
              fom: '2020-09-01',
              tom: '2020-09-30',
              type: 'LØNN',
            },
            {
              beløp: 30_000,
              fom: '2021-11-01',
              tom: '2021-11-30',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const ArbeidsforholdMedSammeOrgNr = meta.story({
  args: {
    erOverstyrer: true,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: '9374546382674846453452720241327384837356378478393893847474783',
          fom: '2019-12-06',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75c',
          stillingsprosent: 100,
          tom: '9999-12-31',
          årsak: 'MANGLENDE_INNTEKTSMELDING',
        },
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId:
            '937454638267484645345272024132738483735636363535424253y4847478465423hdydt36378478393893847474783',
          fom: '2019-06-06',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75d',
          stillingsprosent: 80,
          tom: '2021-12-31',
          årsak: 'MANGLENDE_INNTEKTSMELDING',
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          inntektPrMnd: 30_000,

          arbeidsgiverIdent: '910909090',
          eksternArbeidsforholdId: 'ARB001-001sdsfdsdfsdfwer',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8cwds',
          kontaktpersonNavn: 'Espen Solstråle',
          kontaktpersonNummer: '41925090',
          journalpostId: '1',
          dokumentId: '1',
          mottattDato: '2021-12-01',
          årsak: 'INNTEKTSMELDING_UTEN_ARBEIDSFORHOLD',
        },
        {
          ...fellesInntektsmeldingFelter,
          inntektPrMnd: 30_000,

          arbeidsgiverIdent: '910909090',
          eksternArbeidsforholdId: 'ARB001-001',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c8wew',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          journalpostId: '1',
          dokumentId: '2',
          mottattDato: '2021-12-06',
          årsak: 'INNTEKTSMELDING_UTEN_ARBEIDSFORHOLD',
        },
      ],
      inntekter: [
        {
          arbeidsgiverIdent: '910909088',
          inntekter: [
            {
              beløp: 40_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-07-01',
              tom: '2020-07-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-08-01',
              tom: '2020-08-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-09-01',
              tom: '2020-09-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2021-11-01',
              tom: '2021-11-30',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const ArbeidsforholdMedSammeOrgNrDerEnManglerInntektsmeldingMenIkkeDetAndre = meta.story({
  args: {
    erOverstyrer: true,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: '2433453225',
          fom: '2019-06-06',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75d',
          stillingsprosent: 80,
          tom: '2021-12-31',

          permisjonOgMangel: {
            permisjonFom: '2022-10-01',
            type: 'PERMITTERING',
          },
        },
        {
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId:
            '937454638267484645345272024132738483735636363535424253y4847478465423hdydt36378478393893847474783',
          fom: '2019-06-06',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75d3',
          stillingsprosent: 80,
          tom: '2021-12-31',
          årsak: 'MANGLENDE_INNTEKTSMELDING',
          permisjonOgMangel: {
            permisjonFom: '2022-10-01',
            permisjonTom: '2022-12-01',
            type: 'VELFERDSPERMISJON',
          },
          permisjoner: [],
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          inntektPrMnd: 30_000,

          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: '2433453225',
          internArbeidsforholdId: 'bc9a409c-a15f-4416-856b-5b1ee42eb75d',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          journalpostId: '1',
          dokumentId: '2',
          mottattDato: '2021-12-06',
        },
      ],
      inntekter: [
        {
          arbeidsgiverIdent: '910909088',
          inntekter: [
            {
              beløp: 40_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-07-01',
              tom: '2020-07-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-08-01',
              tom: '2020-08-31',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2020-09-01',
              tom: '2020-09-30',
              type: 'LØNN',
            },
            {
              beløp: 40_000,
              fom: '2021-11-01',
              tom: '2021-11-30',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const FoerRegisterinnhenting = meta.story({
  args: {
    erOverstyrer: true,
    isReadOnly: true,
    aksjonspunkterForPanel: [],
    arbeidOgInntekt: {
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          inntektPrMnd: 40_000,

          arbeidsgiverIdent: '947064649',

          kontaktpersonNavn: 'Dolly Dollesen',
          kontaktpersonNummer: '99999999',
          journalpostId: '524975324',
          dokumentId: '549168225',
          mottattDato: '2022-02-15',
        },
      ],
      arbeidsforhold: [],
      inntekter: [],
      skjæringstidspunkt: '2022-02-16',
    },
  },
});

export const AutomatiskIgnorertInntektsmelding = meta.story({
  args: {
    erOverstyrer: false,
    aksjonspunkterForPanel: [],
    arbeidOgInntekt: {
      inntektsmeldinger: [],
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '947064649',
          internArbeidsforholdId: 'f98840f3-e74b-4255-ac33-b1cdcdb60311',
          eksternArbeidsforholdId: '2',
          fom: '2002-02-16',
          tom: '9999-12-31',
          stillingsprosent: 20,
        },
      ],
      inntekter: [],
      skjæringstidspunkt: '2022-02-05',
    },
  },
});

export const EtterAtEtterspurtInntektsmeldingErKommet = meta.story({
  args: {
    erOverstyrer: false,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
    arbeidOgInntekt: {
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          inntektPrMnd: 20_000,

          arbeidsgiverIdent: '972674818',

          kontaktpersonNavn: 'Dolly Dollesen',
          kontaktpersonNummer: '99999999',
          journalpostId: '524975527',
          dokumentId: '549168458',
          mottattDato: '2022-02-16',

          begrunnelse: 'her vil jeg mase på AG',
          saksbehandlersVurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_INNTEKTSMELDING',
        },
      ],
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '947064649',
          internArbeidsforholdId: '6e220db0-5cdf-410f-b8a0-a78ac4ff87a1',
          eksternArbeidsforholdId: '2',
          fom: '2018-10-01',
          tom: '9999-12-31',
          stillingsprosent: 50,
          årsak: 'MANGLENDE_INNTEKTSMELDING',
          saksbehandlersVurdering: 'FORTSETT_UTEN_INNTEKTSMELDING',
          begrunnelse: 'her trenger jeg ikke IM. ja ja',
        },
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '972674818',
          internArbeidsforholdId: '3aee54db-af17-4b18-8c9c-897be1f4d572',
          eksternArbeidsforholdId: '1',
          fom: '2000-05-13',
          tom: '9999-12-31',
        },
      ],
      inntekter: [
        {
          arbeidsgiverIdent: '947064649',
          inntekter: [
            {
              beløp: 15_000,
              fom: '2021-10-01',
              tom: '2021-02-28',
              type: 'LØNN',
            },
          ],
        },
        {
          arbeidsgiverIdent: '972674818',
          inntekter: [
            {
              beløp: 20_000,
              fom: '2021-10-01',
              tom: '2021-02-28',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2022-02-15',
    },
  },
});

export const SkalViseFødselsnummerForPrivatperson = meta.story({
  args: {
    arbeidsgiverOpplysningerPerId: {
      910_909_088: lagPrivatArbeidsgiver('910909088', 'Bettan', '2000-01-01'),
    },
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-12-06',
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          stillingsprosent: 100,
          tom: '9999-12-31',
          permisjonOgMangel: {
            permisjonFom: '2022-10-01',
            permisjonTom: '2022-12-01',
            type: 'VELFERDSPERMISJON',
          },
        },
      ],
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909088',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
          kontaktpersonNavn: 'Corpolarsen',
          kontaktpersonNummer: '41925090',
          mottattDato: '2021-12-06',
          refusjonPrMnd: 20_000,
          journalpostId: '1',
          dokumentId: '2',
        },
      ],
      inntekter: [
        {
          arbeidsgiverIdent: '910909088',
          inntekter: [
            {
              beløp: 40_000,
              fom: '2020-06-01',
              tom: '2020-06-30',
              type: 'LØNN',
            },
          ],
        },
      ],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const InaktivtArbeidsforholdIkkebestiltInntektsmelding = meta.story({
  args: {
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909090',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-01-01',
          internArbeidsforholdId: 'a1b2c3d4-0000-0000-0000-000000000001',
          stillingsprosent: 100,
          tom: '9999-12-31',
          inaktivÅrsak: 'INAKTIVT_ARBEIDSFORHOLD',
          permisjoner: [],
        },
      ],
      inntektsmeldinger: [],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});

export const InaktivtArbeidsforholdMedMottattInntektsmelding = meta.story({
  args: {
    arbeidOgInntekt: {
      ...InaktivtArbeidsforholdIkkebestiltInntektsmelding.input.args.arbeidOgInntekt,
      inntektsmeldinger: [
        {
          ...fellesInntektsmeldingFelter,
          arbeidsgiverIdent: '910909090',
          eksternArbeidsforholdId: 'ARB001-001',
          inntektPrMnd: 30_000,
          internArbeidsforholdId: 'a1b2c3d4-0000-0000-0000-000000000001',
          mottattDato: '2026-10-22',
          kontaktpersonNavn: 'Kari Hansen',
          kontaktpersonNummer: '99999999',
          journalpostId: '1',
          dokumentId: '2',
        },
      ],
    },
  },
});

export const PermisjonArbeidsforholdIkkebestiltInntektsmelding = meta.story({
  args: {
    arbeidOgInntekt: {
      arbeidsforhold: [
        {
          ...defaultArbeidsforhold,
          arbeidsgiverIdent: '910909090',
          eksternArbeidsforholdId: 'ARB001-001',
          fom: '2019-01-01',
          internArbeidsforholdId: 'a1b2c3d4-0000-0000-0000-000000000001',
          stillingsprosent: 100,
          tom: '9999-12-31',
          inaktivÅrsak: 'PERMISJON',
          permisjoner: [],
        },
      ],
      inntektsmeldinger: [],
      inntekter: [],
      skjæringstidspunkt: '2021-11-10',
    },
  },
});
