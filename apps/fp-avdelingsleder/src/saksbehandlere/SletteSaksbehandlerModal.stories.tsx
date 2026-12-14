import { action } from 'storybook/actions';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { SletteSaksbehandlerModal } from './SletteSaksbehandlerModal';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/saksbehandlere/SletteSaksbehandlerModal',
  component: SletteSaksbehandlerModal,
  decorators: [withIntl],
  args: {
    closeSletteModal: action('button-click'),
    fjernSaksbehandler: action('button-click'),
    valgtSaksbehandler: {
      brukerIdent: 'R12122',
      navn: 'Espen Utvikler',
    },
  },
});

export const Default = meta.story();
