import { action } from 'storybook/actions';

import { alleKodeverk } from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { MenySettPaVentIndex } from './MenySettPaVentIndex';

const meta = preview.meta({
  title: 'sak/sak-meny-sett-pa-vent',
  component: MenySettPaVentIndex,
  args: {
    settBehandlingPaVent: action('button-click'),
    lukkModal: action('button-click'),
    erTilbakekreving: false,
  },
});

export const Default = meta.story({
  args: {
    ventearsaker: alleKodeverk.Venteårsak,
  },
});
