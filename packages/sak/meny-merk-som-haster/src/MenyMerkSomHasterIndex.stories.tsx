import { action } from 'storybook/actions';

import preview from '../.storybook/preview';
import { MenyMerkSomHasterIndex } from './MenyMerkSomHasterIndex';

const meta = preview.meta({
  title: 'sak/sak-meny-merk-som-haster',
  component: MenyMerkSomHasterIndex,
  args: {
    merkSomHaster: action('button-click'),
    lukkModal: action('button-click'),
  },
});

export const Default = meta.story();
