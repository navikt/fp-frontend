import { type ComponentProps } from 'react';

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

import preview from '../.storybook/preview';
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

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof OpptjeningVilkarProsessIndex> }>().meta({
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
});

export const ÅpentAksjonspunkt = meta.story({
  args: {
    fastsattOpptjening: defaultFastsattOpptjening,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
  },
});

export const ÅpentAksjonspunktSvangerskapspenger = meta.story({
  args: {
    fagsak: lagFagsak({ fagsakYtelseType: 'SVP' }),
    fastsattOpptjening: defaultFastsattOpptjening,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
  },
});

export const ÅpentAksjonspunktMedOppholdsperiode = meta.story({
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
});

export const ÅpentAksjonspunktMenUtenAktiviteter = meta.story({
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
});

export const ÅpentAksjonspunktMedKunUtenlandskArbeidsforhold = meta.story({
  args: {
    fastsattOpptjening: defaultFastsattOpptjening,
    harAktivitetSomKanGiOpptjening: false,
    aksjonspunkterForPanel: [defaultAksjonspunkt],
  },
});

export const TidligereOppfyltMenKunUtenlandskArbeidsforhold = meta.story({
  args: {
    status: 'OPPFYLT',
    fastsattOpptjening: defaultFastsattOpptjening,
    harAktivitetSomKanGiOpptjening: false,
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.VURDER_OPPTJENINGSVILKÅRET, { status: 'UTFO', kanLoses: true }),
    ],
  },
});

export const HarIkkeAksjonspunkt = meta.story({
  args: {
    fastsattOpptjening: defaultFastsattOpptjening,
    aksjonspunkterForPanel: [],
  },
});
