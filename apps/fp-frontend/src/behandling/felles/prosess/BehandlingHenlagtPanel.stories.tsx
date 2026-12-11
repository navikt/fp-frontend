import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../../.storybook/preview';
import { BehandlingHenlagtPanel } from './BehandlingHenlagtPanel';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'behandling/prosess/BehandlingHenlagtPanel',
  component: BehandlingHenlagtPanel,
  decorators: [withIntl],
});

export const Default = meta.story({
  args: {
    valgtProsessSteg: 'henlagt',
    settProsessPanelMenyData: () => {},
  },
});
