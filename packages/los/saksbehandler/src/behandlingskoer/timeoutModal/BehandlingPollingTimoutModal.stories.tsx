import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { BehandlingPollingTimoutModal } from './BehandlingPollingTimoutModal';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'behandlingskoer/BehandlingPollingTimoutModal',
  component: BehandlingPollingTimoutModal,
  decorators: [withIntl],
});

export const Default = meta.story();
