import type { ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { AapFaktaIndex } from './AapFaktaIndex';

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof AapFaktaIndex> }>().meta({
  title: 'fakta/fakta-aap',
  component: AapFaktaIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  render: args => <AapFaktaIndex {...args} />,
});

export const ÅpentAksjonspunkt = meta.story({
  args: {
    aksjonspunkt: lagAksjonspunkt(AksjonspunktKode.MANUELL_KONTROLL_AAP_KOMBINERT_ATFL),
  },
});

export const LøstAksjonspunkt = meta.story({
  args: {
    aksjonspunkt: lagAksjonspunkt(AksjonspunktKode.MANUELL_KONTROLL_AAP_KOMBINERT_ATFL, {
      status: 'UTFO',
      begrunnelse: 'Beregningen er gjennomgått og bekreftet korrekt.',
    }),
    isReadOnly: true,
  },
});
