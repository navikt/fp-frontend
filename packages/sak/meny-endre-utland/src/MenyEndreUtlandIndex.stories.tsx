import { action } from 'storybook/actions';

import { alleKodeverk } from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { MenyEndreUtlandIndex } from './MenyEndreUtlandIndex';

const meta = preview.meta({
  title: 'sak/sak-meny-endre-utland',
  component: MenyEndreUtlandIndex,
  args: {
    saksnummer: '123',
    endreFagsakMarkering: action('button-click'),
    lukkModal: action('button-click'),
    fagsakMarkeringerKodeverk: alleKodeverk.FagsakMarkering,
  },
});

export const Default = meta.story();
