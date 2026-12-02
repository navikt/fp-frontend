import { type ComponentProps } from 'react';

import type { Meta, StoryObj } from '@storybook/react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagFagsak,
  lagVilkår,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { FastsattOpptjening } from '@navikt/fp-types';

import { OpptjeningVilkarProsessIndex } from './OpptjeningVilkarProsessIndex';

const defaultFastsattOpptjening = {
  opptjeningperiode: {
    måneder: 2,
    dager: 3,
  },
  fastsattOpptjeningAktivitetList: [
    {
      fom: '2018-01-01',
      tom: '2018-04-04',
      klasse: 'BEKREFTET_GODKJENT',
    },
    {
      fom: '2018-04-05',
      tom: '2018-04-10',
      klasse: 'BEKREFTET_AVVIST',
    },
  ],
  opptjeningFom: '2018-01-01',
  opptjeningTom: '2018-10-01',
} satisfies FastsattOpptjening;

const defaultAksjonspunkt = lagAksjonspunkt(AksjonspunktKode.VURDER_OPPTJENINGSVILKÅRET);

const meta = {
  title: 'prosess/prosess-vilkar-opptjening',
  component: OpptjeningVilkarProsessIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    isReadOnly: false,
    status: 'IKKE_VURDERT',
    fagsak: lagFagsak(),
    vilkårForPanel: [lagVilkår('FP_VK_21')],
    harAktivitetSomKanGiOpptjening: true,
  },
  render: args => <OpptjeningVilkarProsessIndex {...args} />,
} satisfies Meta<PanelDataArgs & ComponentProps<typeof OpptjeningVilkarProsessIndex>>;
export default meta;

type Story = StoryObj<typeof meta>;

export const ÅpentAksjonspunkt: Story = {
  args: {
    fastsattOpptjening: defaultFastsattOpptjening,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
  },
};

export const ÅpentAksjonspunktSvangerskapspenger: Story = {
  args: {
    fagsak: lagFagsak({ fagsakYtelseType: 'SVP' }),
    fastsattOpptjening: defaultFastsattOpptjening,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
  },
};

export const ÅpentAksjonspunktMedOppholdsperiode: Story = {
  args: {
    fastsattOpptjening: {
      opptjeningperiode: {
        måneder: 2,
        dager: 3,
      },
      fastsattOpptjeningAktivitetList: [
        {
          fom: '2018-01-01',
          tom: '2018-04-04',
          klasse: 'BEKREFTET_GODKJENT',
        },
        {
          fom: '2018-04-05',
          tom: '2018-04-10',
          klasse: 'MELLOMLIGGENDE_PERIODE',
        },
        {
          fom: '2018-04-11',
          tom: '2018-06-04',
          klasse: 'BEKREFTET_GODKJENT',
        },
      ],
      opptjeningFom: '2018-01-01',
      opptjeningTom: '2018-06-04',
    } satisfies FastsattOpptjening,
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.MANUELL_VURDERING_AV_SVANGERSKAPSPENGERVILKÅRET)],
  },
};

export const ÅpentAksjonspunktMenUtenAktiviteter: Story = {
  args: {
    fastsattOpptjening: {
      ...defaultFastsattOpptjening,
      opptjeningperiode: {
        dager: 0,
        måneder: 0,
      },
      fastsattOpptjeningAktivitetList: [],
    },
    harAktivitetSomKanGiOpptjening: false,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
  },
};

export const ÅpentAksjonspunktMedKunUtenlandskArbeidsforhold: Story = {
  args: {
    fastsattOpptjening: defaultFastsattOpptjening,
    harAktivitetSomKanGiOpptjening: false,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
  },
};

export const TidligereOppfyltMenKunUtenlandskArbeidsforhold: Story = {
  args: {
    status: 'OPPFYLT',
    fastsattOpptjening: defaultFastsattOpptjening,
    harAktivitetSomKanGiOpptjening: false,
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.VURDER_OPPTJENINGSVILKÅRET, { status: 'UTFO', kanLoses: true }),
    ],
  },
};

export const HarIkkeAksjonspunkt: Story = {
  args: {
    fastsattOpptjening: defaultFastsattOpptjening,
    aksjonspunkterForPanel: [],
  },
};
