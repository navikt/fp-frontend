import { type ComponentProps } from 'react';

import { type PanelDataArgs, withPanelData } from '@navikt/fp-storybook-utils';
import type { AnkeVurdering } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { AnkeProsessIndex } from './AnkeProsessIndex';

const defaultAnkeVurderingResultat = {
  begrunnelse: '',
  erAnkerIkkePart: false,
  erFristIkkeOverholdt: false,
  erIkkeKonkret: false,
  erIkkeSignert: false,
  erSubsidiartRealitetsbehandles: false,
};

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof AnkeProsessIndex> }>().meta({
  title: 'prosess/anke/prosess-anke',
  component: AnkeProsessIndex,
  decorators: [withPanelData],
  args: {
    behandlinger: [],
  },
  render: args => <AnkeProsessIndex {...args} />,
});

export const OmjørResultatTilUgunst = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        ankeVurdering: 'ANKE_OMGJOER',
        begrunnelse: 'Dette er en begrunnelse',
        ankeOmgjørÅrsak: 'ULIK_VURDERING',
        ankeVurderingOmgjør: 'ANKE_TIL_UGUNST',
        fritekstTilBrev: 'Dette er en fritekst',
      },
    } satisfies AnkeVurdering,
  },
});

export const OpphevResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        ankeVurdering: 'ANKE_OPPHEVE_OG_HJEMSENDE',
        begrunnelse: 'Dette er en begrunnelse',
        ankeOmgjørÅrsak: 'ULIK_REGELVERKSTOLKNING',
        fritekstTilBrev: 'Dette er en fritekst',
      },
    } satisfies AnkeVurdering,
  },
});

export const HjemsendResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        ankeVurdering: 'ANKE_HJEMSENDE_UTEN_OPPHEV',
        begrunnelse: 'Dette er en begrunnelse',
        ankeOmgjørÅrsak: 'ULIK_REGELVERKSTOLKNING',
        fritekstTilBrev: 'Dette er en fritekst',
      },
    } satisfies AnkeVurdering,
  },
});

export const AvvisResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        ankeVurdering: 'ANKE_AVVIS',
        begrunnelse: 'Dette er en begrunnelse',
        ankeOmgjørÅrsak: 'ULIK_REGELVERKSTOLKNING',
        erSubsidiartRealitetsbehandles: true,
        erAnkerIkkePart: true,
        erIkkeKonkret: true,
        fritekstTilBrev: 'Dette er en fritekst',
      },
    } satisfies AnkeVurdering,
  },
});

export const StadfestResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        ankeVurdering: 'ANKE_STADFESTE_YTELSESVEDTAK',
        begrunnelse: 'Dette er en begrunnelse',
        fritekstTilBrev: 'Dette er en fritekst',
      },
    } satisfies AnkeVurdering,
  },
});

export const UnderBehandlingIKabal = meta.story({
  args: {
    ankeVurdering: {
      underBehandlingKabal: true,
      behandletAvKabal: false,
    } satisfies AnkeVurdering,
  },
});

export const ErBehandletIKabal = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        ankeVurdering: 'ANKE_OMGJOER',
        ankeVurderingOmgjør: 'ANKE_DELVIS_OMGJOERING_TIL_GUNST',
        begrunnelse: '',
        erAnkerIkkePart: false,
        erFristIkkeOverholdt: false,
        erIkkeKonkret: false,
        erIkkeSignert: false,
        erSubsidiartRealitetsbehandles: false,
      },
      underBehandlingKabal: false,
      behandletAvKabal: true,
    } satisfies AnkeVurdering,
  },
});
