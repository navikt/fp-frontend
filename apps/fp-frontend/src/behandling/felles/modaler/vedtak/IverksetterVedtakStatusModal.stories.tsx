import { action } from 'storybook/actions';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../../../.storybook/preview';
import { IverksetterVedtakStatusModal } from './IverksetterVedtakStatusModal';

import messages from '../../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'behandling/vedtak/IverksetterVedtakStatusModal',
  component: IverksetterVedtakStatusModal,
  decorators: [withIntl],
  args: {
    visModal: true,
    lukkModal: action('button-click'),
  },
});

export const VisIverksetterVedtakInnvilget = meta.story();

export const VisIverksetterVedtakAvslatt = meta.story({
  args: {
    behandlingsresultat: {
      type: 'AVSLÅTT',
      id: 1,

      vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
    },
  },
});
