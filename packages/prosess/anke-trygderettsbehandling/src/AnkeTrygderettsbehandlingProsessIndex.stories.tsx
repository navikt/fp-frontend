import { type ComponentProps } from 'react';

import { type PanelDataArgs, withPanelData } from '@navikt/fp-storybook-utils';
import type { AnkeVurdering } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { AnkeTrygderettsbehandlingProsessIndex } from './AnkeTrygderettsbehandlingProsessIndex';

const defaultAnkeVurderingResultat = {
  begrunnelse: '',
  erAnkerIkkePart: false,
  erFristIkkeOverholdt: false,
  erIkkeKonkret: false,
  erIkkeSignert: false,
  erSubsidiartRealitetsbehandles: false,
};

const meta = preview
  .type<{ args: PanelDataArgs & ComponentProps<typeof AnkeTrygderettsbehandlingProsessIndex> }>()
  .meta({
    title: 'prosess/anke/prosess-anke-trygderettsbehandling',
    component: AnkeTrygderettsbehandlingProsessIndex,
    decorators: [withPanelData],
    render: args => <AnkeTrygderettsbehandlingProsessIndex {...args} />,
  });

export const ResultatVedOmgjortResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        erMerknaderMottatt: true,
        merknadKommentar: 'Dette er en merknad',
        trygderettVurdering: 'ANKE_OMGJOER',
        trygderettOmgjørÅrsak: 'NYE_OPPLYSNINGER',
        trygderettVurderingOmgjør: 'ANKE_TIL_GUNST',
      },
    } satisfies AnkeVurdering,
  },
});

export const ResultatVedOpphevetResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        erMerknaderMottatt: true,
        merknadKommentar: 'Dette er en kommentar',
        trygderettVurdering: 'ANKE_OPPHEVE_OG_HJEMSENDE',
        trygderettOmgjørÅrsak: 'NYE_OPPLYSNINGER',
      },
    } satisfies AnkeVurdering,
  },
});

export const ResultatVedHjemsendtResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        erMerknaderMottatt: true,
        merknadKommentar: 'Dette er en merknad',
        trygderettVurdering: 'ANKE_HJEMSENDE_UTEN_OPPHEV',
        trygderettOmgjørÅrsak: 'NYE_OPPLYSNINGER',
      },
    } satisfies AnkeVurdering,
  },
});

export const ResultatVedAvvistResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        erMerknaderMottatt: true,
        merknadKommentar: 'Dette er en kommentar',
        trygderettVurdering: 'ANKE_AVVIS',
      },
    } satisfies AnkeVurdering,
  },
});

export const ResultatVedStadfestetResultat = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        erMerknaderMottatt: true,
        merknadKommentar: 'Dette er en kommentar',
        trygderettVurdering: 'ANKE_STADFESTE_YTELSESVEDTAK',
      },
    } satisfies AnkeVurdering,
  },
});

export const ErBehandletIKabel = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        trygderettVurdering: 'ANKE_STADFESTE_YTELSESVEDTAK',
      },
      behandletAvKabal: true,
    } satisfies AnkeVurdering,
  },
});

export const ErUnderBehandlingIKabel = meta.story({
  args: {
    ankeVurdering: {
      ankeVurderingResultat: {
        ...defaultAnkeVurderingResultat,
        trygderettVurdering: 'ANKE_STADFESTE_YTELSESVEDTAK',
      },
      underBehandlingKabal: true,
    } satisfies AnkeVurdering,
  },
});
