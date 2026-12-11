import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../../.storybook/preview';
import { ÅpenRevurderingModal } from './ÅpenRevurderingModal';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'behandling/tilbakekreving/ÅpenRevurderingModal',
  component: ÅpenRevurderingModal,
  decorators: [withIntl],
});

export const Default = meta.story({
  args: {
    harÅpenRevurdering: true,
  },
});
