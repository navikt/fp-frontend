import { type ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagArbeidsgiver,
  lagBehandling,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { ArbeidsgiverOpplysningerPerId, Soknad } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { SokersOpplysningspliktVilkarProsessIndex } from './SokersOpplysningspliktVilkarProsessIndex';

const arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId = {
  1234: lagArbeidsgiver('1234', 'arbeidsgiver1'),
};

const søknad = {
  manglendeVedlegg: [
    {
      dokumentType: 'I500027',
      dokumentTittel: 'Inntektsmelding',
      arbeidsgiverReferanse: '1234',
      brukerHarSagtAtIkkeKommer: false,
    },
    {
      dokumentType: 'FØDSELSATTEST',
      dokumentTittel: 'Fødselsattest',
      arbeidsgiverReferanse: undefined,
      brukerHarSagtAtIkkeKommer: false,
    },
  ],
  mottattDato: '2019-01-01',
  søknadsfrist: {
    dagerOversittetFrist: 0,
  },
} satisfies Soknad;

const meta = preview
  .type<{ args: PanelDataArgs & ComponentProps<typeof SokersOpplysningspliktVilkarProsessIndex> }>()
  .meta({
    title: 'prosess/prosess-vilkar-sokers-opplysningsplikt',
    component: SokersOpplysningspliktVilkarProsessIndex,
    decorators: [withMellomlagretFormData, withPanelData],
    args: {
      søknad,
      arbeidsgiverOpplysningerPerId,
    },
    render: args => <SokersOpplysningspliktVilkarProsessIndex {...args} />,
  });

export const UtførtAPMedOppfyltVilkår = meta.story({
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.UTGÅTT_5017, {
        status: 'UTFO',
      }),
    ],
    isReadOnly: true,
    isSubmittable: false,
    status: 'OPPFYLT',
  },
});

export const UtførtAPMedAvslåttVilkår = meta.story({
  args: {
    behandling: lagBehandling({
      behandlingsresultat: {
        avslagsarsak: '1099',
        id: 1,
        type: 'AVSLÅTT',
        vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
      },
    }),
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.UTGÅTT_5017, { status: 'UTFO' })],
    isReadOnly: true,
    isSubmittable: false,
    status: 'IKKE_OPPFYLT',
  },
});

export const KanOverstyreVilkår = meta.story({
  args: {
    aksjonspunkterForPanel: [],
    status: 'OPPFYLT',
    isReadOnly: false,
    isSubmittable: true,
  },
});

export const HarOverstyrtMedOppfyltVilkår = meta.story({
  args: {
    behandling: lagBehandling({
      behandlingsresultat: {
        avslagsarsak: undefined,
        id: 1,
        type: 'INNVILGET',
        vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
      },
    }),
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.SØKERS_OPPLYSNINGSPLIKT_OVST, { status: 'UTFO', aksjonspunktType: 'SAOV' }),
    ],
    isReadOnly: true,
    isSubmittable: false,
    status: 'OPPFYLT',
  },
});

export const HarOverstyrtMedAvslåttVilkår = meta.story({
  args: {
    behandling: lagBehandling({
      behandlingsresultat: {
        avslagsarsak: '1099',
        id: 1,
        type: 'AVSLÅTT',
        vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
      },
    }),
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.SØKERS_OPPLYSNINGSPLIKT_OVST, { status: 'UTFO', aksjonspunktType: 'SAOV' }),
    ],
    isReadOnly: true,
    isSubmittable: false,
    status: 'IKKE_OPPFYLT',
  },
});
