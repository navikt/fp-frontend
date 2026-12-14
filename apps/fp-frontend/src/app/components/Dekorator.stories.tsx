import { action } from 'storybook/actions';

import { getIntlDecorator, withRouter } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { initFetchFpsak } from '../../../.storybook/testdata';
import { SnarvegerProvider } from '../../snarveger/SnarvegerContext';
import { SnarvegerHjelpModal } from '../../snarveger/SnarvegerHjelpModal';
import { Dekorator } from './Dekorator';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'app/Dekorator',
  decorators: [withIntl, withRouter],
  component: Dekorator,
  render: args => (
    <SnarvegerProvider>
      <Dekorator {...args} />
      <SnarvegerHjelpModal />
    </SnarvegerProvider>
  ),
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    queryStrings: {
      errorcode: undefined,
      errormessage: undefined,
    },
    setSiteHeight: () => {},
    crashMessage: undefined,
    hideErrorMessages: false,
    theme: 'light',
    setTheme: action('setTheme'),
    navAnsatt: initFetchFpsak.innloggetBruker,
  },
});

export const Default = meta.story();

export const VisFeilmeldingSomLiggIUrl = meta.story({
  args: {
    queryStrings: {
      errorcode: 'Rest.ErrorMessage.General',
      errormessage: 'Dette er en feilmelding',
    },
  },
});

export const VisTekniskFeilmelding = meta.story({
  args: {
    crashMessage: 'test is undefined',
  },
});

export const SkjulFeilmelding = meta.story({
  args: {
    crashMessage: 'test is undefined',
    hideErrorMessages: true,
  },
});
