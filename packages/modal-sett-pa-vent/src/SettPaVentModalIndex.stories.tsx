import { action } from 'storybook/actions';

import { alleKodeverk, alleKodeverkTilbakekreving } from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { SettPaVentModalIndex } from './SettPaVentModalIndex';

const meta = preview.meta({
  title: 'modal-sett-pa-vent/SettPaVentModal',
  component: SettPaVentModalIndex,
  args: {
    ventearsaker: alleKodeverk['Venteårsak'],
    showModal: true,
    submitCallback: action('button-click'),
    cancelEvent: action('button-click'),
    erTilbakekreving: false,
  },
});

export const BehandlingMedFrist = meta.story({
  args: {
    hasManualPaVent: true,
    frist: '2050-10-10',
  },
});

export const BehandlingSomErAutomatiskPåVentUtenFrist = meta.story({
  args: {
    hasManualPaVent: false,
    ventearsak: 'AAP_DP_ENESTE_AKTIVITET_SVP',
  },
});

export const VenterPåTilbakekrevinggrunnlagMedUtløptFrist = meta.story({
  args: {
    frist: '2015-10-10',
    ventearsak: 'VENT_PÅ_TILBAKEKREVINGSGRUNNLAG',
    hasManualPaVent: false,
    erTilbakekreving: true,
    ventearsaker: alleKodeverkTilbakekreving['Venteårsak'],
  },
});
