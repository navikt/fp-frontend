import type { Decorator } from '@storybook/react';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { SnarvegerProvider } from './SnarvegerContext';
import { SnarvegerOversikt } from './SnarvegerOversikt';

import messages from '../../i18n/nb_NO.json';

const meta = preview.meta({
  title: 'snarveger/SnarvegerOversikt',
  component: SnarvegerOversikt,
  decorators: [getIntlDecorator(messages), withSnarvegerProvider],
});

export const Default = meta.story();

function withSnarvegerProvider(Story: Parameters<Decorator>[0]) {
  return (
    <SnarvegerProvider>
      <Story />
    </SnarvegerProvider>
  );
}
