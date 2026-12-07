import { type ComponentProps } from 'react';

import type { Meta, StoryObj } from '@storybook/react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagArbeidsgiver,
  lagFagsak,
  type PanelDataArgs,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { BeregningsresultatDagytelse, FamilieHendelse, Soknad, StønadskontoType } from '@navikt/fp-types';

import { TilkjentYtelseProsessIndex } from './TilkjentYtelseProsessIndex';

const defaultFamiliehendelse = {
  fødselTermin: {
    fødselsdato: '2019-01-01',
    termindato: '2019-01-01',
  },
} satisfies FamilieHendelse;

const beregningresultat: BeregningsresultatDagytelse = {
  perioder: [
    {
      andeler: [
        {
          uttak: {
            stonadskontoType: 'FELLESPERIODE' satisfies StønadskontoType,
            gradering: false,
          },
          aktivitetStatus: 'AT',
          arbeidsforholdType: 'ARBEID',
          arbeidsgiverReferanse: '',
          refusjon: 0,
          tilSøker: 0,
          utbetalingsgrad: 0,
          sisteUtbetalingsdato: '',
          eksternArbeidsforholdId: '',
        },
      ],
      fom: '2018-01-01',
      tom: '2019-01-10',
      dagsats: 1000,
    },
    {
      andeler: [
        {
          uttak: {
            stonadskontoType: 'FORELDREPENGER' satisfies StønadskontoType,
            gradering: false,
          },
          aktivitetStatus: 'AT',
          arbeidsforholdType: 'ARBEID',
          arbeidsgiverReferanse: '',
          refusjon: 0,
          tilSøker: 0,
          utbetalingsgrad: 0,
          sisteUtbetalingsdato: '',
          eksternArbeidsforholdId: '',
        },
      ],
      fom: '2019-02-01',
      tom: '2019-06-10',
      dagsats: 100,
    },
  ],
};

const søknad = {
  mottattDato: '2019-01-10',
  manglendeVedlegg: [],
  søknadsfrist: {
    dagerOversittetFrist: 0,
  },
} satisfies Soknad;

const meta = {
  title: 'prosess/prosess-tilkjent-ytelse',
  component: TilkjentYtelseProsessIndex,
  decorators: [withPanelData],
  args: {
    beregningresultat,
    familiehendelse: defaultFamiliehendelse,
    søknad,
    arbeidsgiverOpplysningerPerId: {
      123_456_789: lagArbeidsgiver('123456789', 'EQUINOR ASA AVD STATOIL SOKKELVIRKSOMHET'),
    },
    fagsak: lagFagsak(),
  },
  render: args => <TilkjentYtelseProsessIndex {...args} />,
} satisfies Meta<PanelDataArgs & ComponentProps<typeof TilkjentYtelseProsessIndex>>;
export default meta;

type Story = StoryObj<typeof meta>;

export const UtenAksjonspunkt: Story = {
  args: {
    aksjonspunkterForPanel: [],
  },
};

export const UtførtAksjonspunkt: Story = {
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.UTGÅTT_5090, {
        status: 'UTFO',
        begrunnelse: 'Dette er en begrunnelse saksbehandler tidligere har gjort.',
      }),
    ],
  },
};

export const MedFeriepengegrunnlag: Story = {
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.UTGÅTT_5090)],
    feriepengegrunnlag: {
      andeler: [
        {
          aktivitetStatus: 'AT',
          opptjeningsår: 2,
          årsbeløp: 500_000,
          erBrukerMottaker: true,
          arbeidsgiverId: '',
          arbeidsforholdId: '',
        },
      ],
    },
  },
};

export const MedFeriepengegrunnlagFlereÅrOgAndeler: Story = {
  args: {
    aksjonspunkterForPanel: [],
    arbeidsgiverOpplysningerPerId: {
      123_456_789: lagArbeidsgiver('123456789', 'Eksempelbedrift AS'),
      910_909_088: lagArbeidsgiver('910909088', 'Annen bedrift AS'),
    },
    feriepengegrunnlag: {
      andeler: [
        {
          aktivitetStatus: 'AT',
          opptjeningsår: 2020,
          årsbeløp: 11_000,
          erBrukerMottaker: true,
          arbeidsgiverId: '123456789',
        },
        {
          aktivitetStatus: 'AT',
          opptjeningsår: 2018,
          årsbeløp: 8_000,
          erBrukerMottaker: true,
          arbeidsgiverId: '123456789',
        },
        {
          aktivitetStatus: 'AT',
          opptjeningsår: 2018,
          årsbeløp: 12_000,
          erBrukerMottaker: false,
          arbeidsgiverId: '123456789',
        },
        {
          aktivitetStatus: 'AT',
          opptjeningsår: 2018,
          årsbeløp: 18_000,
          erBrukerMottaker: false,
          arbeidsgiverId: '910909088',
        },
        {
          aktivitetStatus: 'AT',
          opptjeningsår: 2019,
          årsbeløp: 24_000,
          erBrukerMottaker: false,
          arbeidsgiverId: '123456789',
        },
        {
          aktivitetStatus: 'AT',
          opptjeningsår: 2019,
          årsbeløp: 7_000,
          erBrukerMottaker: true,
          arbeidsgiverId: '910909088',
        },
      ],
    },
  },
};

export const MedBarnFodtLengeForForstePeriode: Story = {
  args: {
    aksjonspunkterForPanel: [],
    familiehendelse: {
      fødselTermin: {
        fødselsdato: '2017-01-01',
      },
    } satisfies FamilieHendelse,
  },
};

export const MedPeriodeUtenDagsats: Story = {
  args: {
    aksjonspunkterForPanel: [],
    beregningresultat: {
      perioder: [
        ...(beregningresultat.perioder ?? []),
        {
          andeler: [
            {
              uttak: {
                stonadskontoType: 'FORELDREPENGER' satisfies StønadskontoType,
                gradering: false,
                periodeResultatType: 'INNVILGET',
              },
              aktivitetStatus: 'AT',
              arbeidsforholdType: 'ARBEID',
              arbeidsgiverReferanse: '',
              refusjon: 0,
              tilSøker: 0,
              utbetalingsgrad: 0,
              sisteUtbetalingsdato: '',
              eksternArbeidsforholdId: '',
            },
          ],
          fom: '2019-06-11',
          tom: '2019-07-01',
          dagsats: 0,
        },
      ],
    } satisfies BeregningsresultatDagytelse,
  },
};

export const MedAvslåttPeriodeUtenDagsats: Story = {
  args: {
    aksjonspunkterForPanel: [],
    beregningresultat: {
      perioder: [
        ...(beregningresultat.perioder ?? []),
        {
          andeler: [
            {
              uttak: {
                stonadskontoType: 'FORELDREPENGER' satisfies StønadskontoType,
                gradering: false,
                periodeResultatType: 'AVSLÅTT',
              },
              aktivitetStatus: 'AT',
              arbeidsforholdType: 'ARBEID',
              arbeidsgiverReferanse: '',
              refusjon: 0,
              tilSøker: 0,
              utbetalingsgrad: 0,
              sisteUtbetalingsdato: '',
              eksternArbeidsforholdId: '',
            },
          ],
          fom: '2019-06-11',
          tom: '2019-07-01',
          dagsats: 0,
        },
      ],
    } satisfies BeregningsresultatDagytelse,
  },
};
