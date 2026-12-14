import { action } from 'storybook/actions';

import preview from '../.storybook/preview';
import { MessagesModalSakIndex } from './MessagesModalSakIndex';

const meta = preview.meta({
  title: 'sak/sak-meldinger/modal',
  component: MessagesModalSakIndex,
  args: {
    showModal: true,
    closeEvent: action('button-click'),
  },
});

export const Default = meta.story();
