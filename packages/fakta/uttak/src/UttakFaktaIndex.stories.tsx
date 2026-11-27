import type { ComponentProps } from 'react';

import type { Meta, StoryObj } from '@storybook/react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagArbeidsgiver,
  lagFagsak,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { ArbeidsgiverOpplysningerPerId } from '@navikt/fp-types';

import { OverføringÅrsak } from './kodeverk/overføringÅrsak';
import { UttakFaktaIndex } from './UttakFaktaIndex';

const arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId = {
  910_909_088: lagArbeidsgiver('910909088', 'BEDRIFT AS'),
};

const meta = {
  title: 'fakta/fakta-uttak',
  component: UttakFaktaIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    arbeidsgiverOpplysningerPerId,
    harSattEndringsdato: false,
    faktaArbeidsforhold: [
      {
        arbeidsgiverReferanse: '910909088',
        arbeidType: 'ORDINÆRT_ARBEID',
      },
      {
        arbeidType: 'SELVSTENDIG_NÆRINGSDRIVENDE',
        arbeidsgiverReferanse: 'null',
      },
    ],
  },
  render: args => <UttakFaktaIndex {...args} />,
} satisfies Meta<PanelDataArgs & ComponentProps<typeof UttakFaktaIndex>>;
export default meta;

type Story = StoryObj<typeof meta>;

export const VisUttaksperiodeUtenAksjonspunkt: Story = {
  args: {
    aksjonspunkterForPanel: [],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'MØDREKVOTE',
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
  },
};

export const VisUttaksperiodeUtenAksjonspunktKanOverstyre: Story = {
  args: {
    aksjonspunkterForPanel: [],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'MØDREKVOTE',
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: true,
  },
};

export const VisUttaksperiodeMedAksjonspunkt: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 10,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        samtidigUttaksprosent: 80,
        flerbarnsdager: true,
        periodeKilde: 'SØKNAD',
      },
      {
        fom: '2022-12-02',
        tom: '2022-12-10',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
      {
        fom: '2022-12-11',
        tom: '2022-12-20',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
  },
};

export const VisUtsettelseperiodeMedAksjonspunkt: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        avklartDekningsgrad: 100,
        søker: {
          dekningsgrad: 100,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        utsettelseÅrsak: 'ARBEID',
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
  },
};

export const VisOverføringsperiodeMedAksjonspunkt: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        overføringÅrsak: OverføringÅrsak.IKKE_RETT_ANNEN_FORELDER,
        uttakPeriodeType: 'MØDREKVOTE',
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
  },
};

export const VisGradertOverføringsperiodeMedAksjonspunkt: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        overføringÅrsak: OverføringÅrsak.SYKDOM_ANNEN_FORELDER,
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 40,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
  },
};

export const VisAksjonspunktDerIngenPerioderFinnes: Story = {
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_INGEN_PERIODER)],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '2022-01-31',
    },
    uttakKontrollerFaktaPerioder: [],
    harSattEndringsdato: false,
  },
};

export const VisAksjonspunktDerArbeidsfoholdErUkjentVedGradering: Story = {
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_GRADERING_UKJENT_AKTIVITET)],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '2022-01-31',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '91090823',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
  },
};

export const VisAksjonspunktDerEnIkkeHarBeregningsgrunnlagVedGradering: Story = {
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG)],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '2022-01-31',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910923',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
  },
};

export const VisPanelDerAksjonspunktErLøstOgBehandlingAvsluttet: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG, {
        status: 'UTFO',
      }),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '2022-01-31',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        samtidigUttaksprosent: 50,
        morsAktivitet: 'ARBEID',
        flerbarnsdager: true,
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
    isReadOnly: true,
  },
};

export const VisBegrunnelseFraTidligereUtgaveAvPanel: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG, { status: 'UTFO' }),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '2022-01-31',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        samtidigUttaksprosent: 50,
        morsAktivitet: 'ARBEID',
        flerbarnsdager: true,
        periodeKilde: 'SØKNAD',
        begrunnelse: 'Dette er en gammel begrunnelse',
      },
    ],
    harSattEndringsdato: false,
    isReadOnly: true,
  },
};

export const VisUttaksperiodeMedAksjonspunktForFar: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2022-01-31',
      dekningsgrader: {
        annenPart: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
        avklartDekningsgrad: 80,
        søker: {
          dekningsgrad: 80,
          søknadsdato: '2022-01-31',
        },
      },
      startDatoForPermisjon: '2022-01-31',
    },
    uttakKontrollerFaktaPerioder: [
      {
        fom: '2022-11-12',
        tom: '2022-12-01',
        uttakPeriodeType: 'FELLESPERIODE',
        arbeidstidsprosent: 10,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        samtidigUttaksprosent: 80,
        flerbarnsdager: true,
        periodeKilde: 'SØKNAD',
      },
      {
        fom: '2022-12-02',
        tom: '2022-12-10',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
      {
        fom: '2022-12-11',
        tom: '2022-12-20',
        uttakPeriodeType: 'MØDREKVOTE',
        arbeidstidsprosent: 50,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
        flerbarnsdager: false,
        periodeKilde: 'SØKNAD',
      },
    ],
    harSattEndringsdato: false,
    fagsak: lagFagsak({ relasjonsRolleType: 'FARA' }),
  },
};
