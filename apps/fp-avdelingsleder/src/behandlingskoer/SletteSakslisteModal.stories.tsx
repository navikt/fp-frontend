import { action } from 'storybook/actions';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { lagNySaksliste } from '../../testdata/lagNySaksliste';
import { SletteSakslisteModal } from './SletteSakslisteModal';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  component: SletteSakslisteModal,
  decorators: [withIntl],
  args: {
    cancel: action('cancel'),
    submit: action('submit'),
  },
});

export const Default = meta.story({
  args: {
    valgtSaksliste: lagNySaksliste({ navn: 'Saksliste 1', sakslisteId: 1234 }),
  },
});
