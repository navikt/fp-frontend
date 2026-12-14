import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { IkkeTilgangTilAvdelingslederPanel } from './IkkeTilgangTilAvdelingslederPanel';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/IkkeTilgangTilAvdelingslederPanel',
  component: IkkeTilgangTilAvdelingslederPanel,
  decorators: [withIntl],
});

export const IkkeTilgangTilAvdelingsleder = meta.story();
