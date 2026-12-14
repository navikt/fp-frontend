import type { ReactRenderer } from '@storybook/react';
import { action } from 'storybook/actions';
import type { DecoratorFunction } from 'storybook/internal/types';

import { alleKodeverk } from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { FagsakProfilSakIndex } from './FagsakProfilSakIndex';

import '@navikt/ft-ui-komponenter/dist/style.css';

const withStylerovider: DecoratorFunction<ReactRenderer> = Story => (
  <div style={{ width: '600px', backgroundColor: 'var(--ax-bg-default)', padding: '30px' }}>
    <Story />
  </div>
);

const meta = preview.meta({
  title: 'sak/sak-fagsak-profil',
  component: FagsakProfilSakIndex,
  decorators: [withStylerovider],
});

export const Default = meta.story({
  args: {
    saksnummer: '232341251',
    fagsakYtelseType: alleKodeverk.FagsakYtelseType.find(ytelse => ytelse.kode === 'FP')!,
    fagsakMarkeringTekster: ['Næring', 'Utland'],
    fagsakStatus: alleKodeverk.FagsakStatus.find(status => status.kode === 'OPPR')!,
    dekningsgrad: 100,
    toggleSideMeny: action('button-click'),
    visSideMeny: true,
  },
});
