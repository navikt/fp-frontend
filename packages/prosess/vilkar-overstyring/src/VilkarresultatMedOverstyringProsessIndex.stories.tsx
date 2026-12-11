import { type ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagBehandling,
  lagFagsak,
  lagVilkår,
  type PanelDataArgs,
  type PanelOverstyringContextArgs,
  withMellomlagretFormData,
  withPanelData,
  withPanelOverstyring,
} from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { VilkarresultatMedOverstyringProsessIndex } from './VilkarresultatMedOverstyringProsessIndex';

const meta = preview
  .type<{
    args: PanelDataArgs & PanelOverstyringContextArgs & ComponentProps<typeof VilkarresultatMedOverstyringProsessIndex>;
  }>()
  .meta({
    title: 'prosess/prosess-vilkar-overstyring',
    component: VilkarresultatMedOverstyringProsessIndex,
    decorators: [withMellomlagretFormData, withPanelData, withPanelOverstyring],
    args: {
      behandling: lagBehandling(),
      kanOverstyreAccess: { isEnabled: true, employeeHasAccess: true },
      status: 'OPPFYLT',
      medlemskapManuellBehandlingResultat: undefined,
    },
    render: props => {
      return <VilkarresultatMedOverstyringProsessIndex {...props} />;
    },
  });

export const OverstyringspanelForFødsel = meta.story({
  args: {
    panelTekstKode: 'Inngangsvilkar.Fodselsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET,
    vilkår: lagVilkår('FP_VK_1'),
  },
});

export const OverstyringspanelForMedlemskap = meta.story({
  args: {
    panelTekstKode: 'Inngangsvilkar.Medlemskapsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_MEDLEMSKAPSVILKÅRET,
    vilkår: lagVilkår('FP_VK_2'),
    behandling: lagBehandling({ type: 'BT-004' }),
  },
});

export const OverstyringErUtførtForMedlemskap = meta.story({
  args: {
    panelTekstKode: 'Inngangsvilkar.Medlemskapsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_MEDLEMSKAPSVILKÅRET,
    vilkår: lagVilkår('FP_VK_2'),
    behandling: lagBehandling({
      aksjonspunkt: [lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_MEDLEMSKAPSVILKÅRET, { status: 'UTFO' })],
    }),
    status: 'IKKE_OPPFYLT',
    medlemskapManuellBehandlingResultat: {
      avslagskode: '1025',
      opphørFom: '2022-02-19',
    },
  },
});

export const OverstyringForForutgåendeMedlemskap = meta.story({
  args: {
    fagsak: lagFagsak({ fagsakYtelseType: 'ES' }),
    panelTekstKode: 'Inngangsvilkar.Medlemskapsvilkaret',
    vilkår: lagVilkår('FP_VK_2_F'),
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_FORUTGÅENDE_MEDLEMSKAPSVILKÅR,
  },
});

export const OverstyringErUtførtForForutgåendeMedlemskap = meta.story({
  args: {
    fagsak: lagFagsak({ fagsakYtelseType: 'ES' }),
    panelTekstKode: 'Inngangsvilkar.Medlemskapsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_FORUTGÅENDE_MEDLEMSKAPSVILKÅR,
    vilkår: lagVilkår('FP_VK_2_F'),
    behandling: lagBehandling({
      aksjonspunkt: [
        lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_FORUTGÅENDE_MEDLEMSKAPSVILKÅR, { status: 'UTFO' }),
      ],
    }),
    status: 'IKKE_OPPFYLT',
    medlemskapManuellBehandlingResultat: {
      avslagskode: '1052',
      medlemFom: '2022-02-19',
    },
  },
});

export const OverstyringspanelForOpptjening = meta.story({
  args: {
    panelTekstKode: 'Inngangsvilkar.Opptjeningsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_OPPTJENINGSVILKÅRET,
    vilkår: lagVilkår('FP_VK_23'),
  },
});

export const OverstyrtAksjonspunktSomErBekreftet = meta.story({
  args: {
    behandling: lagBehandling({
      behandlingsresultat: {
        avslagsarsak: '1002',
        id: 1,
        type: 'AVSLÅTT',
        vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
      },
      aksjonspunkt: [lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET, { status: 'UTFO' })],
    }),
    status: 'IKKE_OPPFYLT',
    panelTekstKode: 'Inngangsvilkar.Fodselsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET,
    vilkår: lagVilkår('FP_VK_1'),
  },
});

export const OverstyringAvOpptjeningsvilkåretSomIkkeErVurdert = meta.story({
  args: {
    behandling: lagBehandling({
      behandlingsresultat: {
        avslagsarsak: '1035',
        id: 1,
        type: 'OPPHØR',
        vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
      },
    }),
    status: 'IKKE_VURDERT',
    panelTekstKode: 'Inngangsvilkar.Opptjeningsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_OPPTJENINGSVILKÅRET,
    vilkår: lagVilkår('FP_VK_23'),
  },
});

export const OverstyringAvOpptjeningUtenAktivitetSomKanGiOpptjening = meta.story({
  args: {
    panelTekstKode: 'Inngangsvilkar.Opptjeningsvilkaret',
    overstyringApKode: AksjonspunktKode.OVERSTYRING_AV_OPPTJENINGSVILKÅRET,
    vilkår: lagVilkår('FP_VK_23'),
    harAktivitetSomKanGiOpptjening: false,
  },
});

export const LøpendeMedlemskapSomErOverstyrtVisesBareIReadOnlyMode = meta.story({
  args: {
    panelTekstKode: 'Behandlingspunkt.FortsattMedlemskap',
    overstyringApKode: AksjonspunktKode.UTGÅTT_6012,
    vilkår: lagVilkår('FP_VK_2_L'),
    behandling: lagBehandling({
      aksjonspunkt: [lagAksjonspunkt(AksjonspunktKode.UTGÅTT_6012, { status: 'UTFO' })],
    }),
    status: 'OPPFYLT',
    kanOverstyreAccess: { isEnabled: false, employeeHasAccess: false },
    isReadOnly: true,
  },
});

export const LøpendeMedlemskapVisningSomIkkeErOverstyrt = meta.story({
  args: {
    panelTekstKode: 'Behandlingspunkt.FortsattMedlemskap',
    overstyringApKode: AksjonspunktKode.UTGÅTT_6012,
    vilkår: lagVilkår('FP_VK_2_L'),
    status: 'IKKE_OPPFYLT',
    kanOverstyreAccess: { isEnabled: false, employeeHasAccess: false },
    isReadOnly: true,
  },
});
