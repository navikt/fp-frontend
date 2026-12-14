import type { ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  alleKodeverk,
  alleKodeverkTilbakekreving,
  lagAksjonspunkt,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { VergeFaktaIndex } from './VergeFaktaIndex';

const merknaderFraBeslutter = {
  notAccepted: false,
};

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof VergeFaktaIndex> }>().meta({
  title: 'fakta/fakta-verge',
  component: VergeFaktaIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AVKLAR_VERGE)],
    alleKodeverk: { ...alleKodeverk, ...alleKodeverkTilbakekreving },
    alleMerknaderFraBeslutter: {
      [AksjonspunktKode.AVKLAR_VERGE]: merknaderFraBeslutter,
    },
  },
  render: args => <VergeFaktaIndex {...args} />,
});

export const ÅpentAksjonpunkt = meta.story({
  args: {
    verge: undefined,
    isReadOnly: false,
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AVKLAR_VERGE)],
  },
});

export const ReadOnlyUtført = meta.story({
  args: {
    verge: {
      vergeType: 'ADVOKAT',
      navn: 'Ola Nordmann',
      organisasjonsnummer: '123456789',
      gyldigFom: '2025-01-01',
      gyldigTom: '2025-12-31',
    },
    isReadOnly: true,
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AVKLAR_VERGE, { status: 'UTFO' })],
  },
});

export const UtenAksjonpunkt = meta.story({
  args: {
    verge: {
      vergeType: 'ADVOKAT',
      navn: 'Ola Nordmann',
      organisasjonsnummer: '123456789',
      gyldigFom: '2025-01-01',
      gyldigTom: '2025-12-31',
    },
    isReadOnly: true,
    aksjonspunkterForPanel: [],
  },
});
