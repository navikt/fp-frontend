import { type ComponentProps } from 'react';

import { action } from 'storybook/actions';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagBehandling,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { VarselOmRevurderingProsessIndex } from './VarselOmRevurderingProsessIndex';

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof VarselOmRevurderingProsessIndex> }>().meta({
  component: VarselOmRevurderingProsessIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.VARSEL_REVURDERING_MANUELL)],
    previewCallback: action('button-click'),
    isReadOnly: false,
  },
  render: args => <VarselOmRevurderingProsessIndex {...args} />,
});

export const ForFørstegangsbehandling = meta.story({
  args: {
    behandling: lagBehandling({ språkkode: 'NN' }),
  },
});

export const ForRevurdering = meta.story({
  args: {
    behandling: lagBehandling({ språkkode: 'NN', type: 'BT-004' }),
  },
});

export const Readonly = meta.story({
  args: {
    behandling: lagBehandling({ språkkode: 'NN' }),
    isReadOnly: true,
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.VARSEL_REVURDERING_MANUELL, { begrunnelse: 'Test begrunnelse' }),
    ],
  },
});
