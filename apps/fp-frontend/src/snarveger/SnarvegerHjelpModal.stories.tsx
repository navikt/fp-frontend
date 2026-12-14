import { useEffect } from 'react';

import type { Decorator } from '@storybook/react';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { SnarvegerProvider, useSnarvegerContext } from './SnarvegerContext';
import { SnarvegerHjelpModal } from './SnarvegerHjelpModal';

import messages from '../../i18n/nb_NO.json';

const meta = preview.meta({
  title: 'snarveger/SnarvegerHjelpModal',
  component: SnarvegerHjelpModal,
  decorators: [getIntlDecorator(messages), withSnarvegerProvider],
  parameters: {
    layout: 'fullscreen',
  },
});

export const Åpen = meta.story({
  render: () => <SnarvegerHjelpModalÅpen />,
});

function withSnarvegerProvider(Story: Parameters<Decorator>[0]) {
  return (
    <SnarvegerProvider>
      <Story />
    </SnarvegerProvider>
  );
}

function SnarvegerHjelpModalÅpen() {
  const { settSnarveiModalÅpen } = useSnarvegerContext();

  useEffect(() => {
    settSnarveiModalÅpen(true);
  }, [settSnarveiModalÅpen]);

  return <SnarvegerHjelpModal />;
}
