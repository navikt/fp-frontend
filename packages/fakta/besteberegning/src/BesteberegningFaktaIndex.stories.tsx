import type { ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagArbeidsgiver,
  lagPrivatArbeidsgiver,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { ArbeidsgiverOpplysningerPerId } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { BesteberegningFaktaIndex } from './BesteberegningFaktaIndex';
import { beregningsgrunnlag as scenarioBG } from './scenario/BesteberegningScenario';

const arbeidsgiverOpplysninger: ArbeidsgiverOpplysningerPerId = {
  974_652_269: lagArbeidsgiver('974652269', 'BEDRIFT AS'),
  6_823_424_234_232: lagPrivatArbeidsgiver('6823424234232', 'Testy Test', '1943-03-03'),
};

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof BesteberegningFaktaIndex> }>().meta({
  title: 'fakta/fakta-besteberegning',
  component: BesteberegningFaktaIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    arbeidsgiverOpplysninger,
  },
  render: args => <BesteberegningFaktaIndex {...args} />,
});

export const BesteberegningMedDagpengerOgArbeid = meta.story({
  args: {
    aksjonspunkterForPanel: [],
    beregningsgrunnlag: scenarioBG,
  },
});

export const BesteberegningMedTomBeregningsgrunnlagPeriode = meta.story({
  args: {
    aksjonspunkterForPanel: [],
    beregningsgrunnlag: {
      ...scenarioBG,
      beregningsgrunnlagPeriode: [],
    },
  },
});

export const BesteberegningMedDagpengerOgArbeidÅpentAksjonspunkt = meta.story({
  args: {
    beregningsgrunnlag: scenarioBG,
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.UTGÅTT_5048)],
  },
});

export const BesteberegningMedDagpengerOgArbeidLukketAksjonspunktPåVent = meta.story({
  args: {
    beregningsgrunnlag: scenarioBG,
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.UTGÅTT_5048, {
        status: 'UTFO',
        begrunnelse: 'Min begrunnelse for at besteberegningen er feil',
      }),
    ],
  },
});

export const BesteberegningMedAvvik = meta.story({
  args: {
    beregningsgrunnlag: scenarioBG,
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.UTGÅTT_5048)],
  },
});
