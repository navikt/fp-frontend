import { action } from 'storybook/actions';

import { alleKodeverk, getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { SettPaVentReadOnlyModal } from './SettPaVentReadOnlyModal';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'fagsak/SettPaVentReadOnlyModal',
  component: SettPaVentReadOnlyModal,
  decorators: [withIntl],
});

export const Default = meta.story({
  args: {
    ventearsaker: alleKodeverk.Venteårsak,
    ventearsak: 'AAP_DP_ENESTE_AKTIVITET_SVP',
    lukkCallback: action('button-click'),
  },
});
