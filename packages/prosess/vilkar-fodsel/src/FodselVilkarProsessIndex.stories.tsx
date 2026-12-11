import { type ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagVilkår,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { BehandlingFpSak, Vilkår } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { FodselVilkarProsessIndex } from './FodselVilkarProsessIndex';

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof FodselVilkarProsessIndex> }>().meta({
  title: 'prosess/prosess-vilkar-fodsel',
  component: FodselVilkarProsessIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    vilkårForPanel: [lagVilkår('FP_VK_1')] satisfies Vilkår[],
  },
  render: args => <FodselVilkarProsessIndex {...args} />,
});

export const ÅpentAksjonspunkt = meta.story({
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AVKLAR_OM_SØKER_HAR_MOTTATT_STØTTE)],
    status: 'IKKE_VURDERT',
  },
});

export const OppfyltVilkår = meta.story({
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(
        AksjonspunktKode.AVKLAR_OM_SØKER_HAR_MOTTATT_STØTTE,

        {
          status: 'UTFO',
          begrunnelse: 'Dette vilkåret er godkjent',
        },
      ),
    ],
    isReadOnly: true,
    isSubmittable: false,
    status: 'OPPFYLT',
  },
});

export const AvslåttVilkår = meta.story({
  args: {
    behandling: {
      uuid: '1',
      versjon: 1,
      type: 'BT-002',
      status: 'UTRED',
      språkkode: '-',
      behandlingsresultat: {
        avslagsarsak: '1002',
        id: 0,
        type: 'AVSLÅTT',
        vedtaksbrevStatus: 'VEDTAKSBREV_PRODUSERES',
      },
      behandlingPåVent: false,
      behandlingHenlagt: false,
      aksjonspunkt: [],
      behandlingÅrsaker: [],
      behandlendeEnhetId: '',
      behandlendeEnhetNavn: '',
      aktivPapirsøknad: false,
      vilkår: [],
      links: [],
      harSøknad: false,
      harSattEndringsdato: false,
      id: 1,
      opprettet: '2020-01-01',
    } satisfies BehandlingFpSak,
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.AVKLAR_OM_SØKER_HAR_MOTTATT_STØTTE, {
        status: 'UTFO',
        begrunnelse: 'Dette vilkåret er avslått',
      }),
    ],
    isReadOnly: true,
    isSubmittable: false,
    status: 'IKKE_OPPFYLT',
  },
});
