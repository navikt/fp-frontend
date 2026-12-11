import { action } from 'storybook/actions';

import preview from '../.storybook/preview';
import { MenyApneForEndringerIndex } from './MenyApneForEndringerIndex';

const meta = preview.meta({
  title: 'sak/sak-meny-apne-for-endringer',
  component: MenyApneForEndringerIndex,
  args: {
    apneBehandlingForEndringer: action('button-click'),
    lukkModal: action('button-click'),
  },
});

export const Default = meta.story();
