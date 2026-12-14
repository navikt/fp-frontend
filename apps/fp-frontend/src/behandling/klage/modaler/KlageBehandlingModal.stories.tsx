import { action } from 'storybook/actions';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../../.storybook/preview';
import { KlageBehandlingModal } from './KlageBehandlingModal';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'behandling/klage/KlageBehandlingModal',
  component: KlageBehandlingModal,
  decorators: [withIntl],
});

export const Default = meta.story({
  args: {
    visModal: true,
    lukkModal: action('button-click'),
  },
});
