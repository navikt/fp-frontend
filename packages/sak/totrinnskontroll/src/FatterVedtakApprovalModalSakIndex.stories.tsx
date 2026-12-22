import { action } from 'storybook/actions';

import { lagFagsakBehandling } from '@navikt/fp-storybook-utils';
import type { FagsakBehandlingDtoFpSak } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { FatterVedtakTotrinnskontrollModalSakIndex } from './FatterVedtakTotrinnskontrollModalSakIndex';

const DEFAULT_BEHANDLING = lagFagsakBehandling({ status: 'FVED' });

const BEHANDLINGSRESULTAT_OPPHØR = {
  type: 'OPPHØR',
  id: 1,
  vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
} satisfies FagsakBehandlingDtoFpSak['behandlingsresultat'];

const meta = preview.meta({
  title: 'sak/sak-totrinnskontroll-fatter-vedtak-modal',
  component: FatterVedtakTotrinnskontrollModalSakIndex,
  args: {
    closeEvent: action('button-click'),
  },
});

export const EtterFatterVedtakOgGodkjent = meta.story({
  args: {
    behandling: DEFAULT_BEHANDLING,
    allAksjonspunktApproved: true,
  },
});

export const EtterGodkjenningNårBehandlingIverksettes = meta.story({
  tags: ['!dev', '!autodocs'],
  args: {
    behandling: lagFagsakBehandling({ status: 'IVED' }),
    allAksjonspunktApproved: true,
  },
});

export const EtterGodkjenning = meta.story({
  args: {
    behandling: { ...DEFAULT_BEHANDLING, behandlingsresultat: BEHANDLINGSRESULTAT_OPPHØR },
    allAksjonspunktApproved: true,
  },
});

export const EtterGodkjenningAvKlage = meta.story({
  args: {
    behandling: { ...DEFAULT_BEHANDLING, type: 'BT-003', behandlingsresultat: BEHANDLINGSRESULTAT_OPPHØR },
    allAksjonspunktApproved: true,
  },
});

export const EtterTilbakesendingTilSaksbehandler = meta.story({
  args: {
    behandling: { ...DEFAULT_BEHANDLING, behandlingsresultat: BEHANDLINGSRESULTAT_OPPHØR },
    allAksjonspunktApproved: false,
  },
});
