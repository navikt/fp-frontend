import { action } from 'storybook/actions';

import preview from '../../.storybook/preview';
import { MenyTaAvVentIndex } from './MenyTaAvVentIndex';

const meta = preview.meta({
  title: 'sak/sak-meny-ta-av-vent',
  component: MenyTaAvVentIndex,
  args: {
    taBehandlingAvVent: action('button-click'),
    lukkModal: action('button-click'),
  },
});

export const Default = meta.story();
