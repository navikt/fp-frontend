import { action } from 'storybook/actions';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { SøkForm } from './SøkForm';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'søk/SøkForm',
  component: SøkForm,
  decorators: [withIntl],
  args: {
    onSubmit: action('button-click'),
    resetSearch: action('button-click'),
  },
});

export const Søkeskjema = meta.story({
  args: {
    searchStarted: false,
    kanSaksbehandle: true,
  },
});

export const SøkeskjemaNårEnIkkeKanVelgeÅReservere = meta.story({
  args: {
    searchStarted: false,
    kanSaksbehandle: false,
  },
});

export const SøkeskjemaNårSøkPågår = meta.story({
  args: {
    searchStarted: true,
    kanSaksbehandle: true,
  },
});

export const SøkeskjemaMedFeilmelding = meta.story({
  args: {
    kanSaksbehandle: true,
    searchStarted: true,
    searchResultAccessDenied: { feilmelding: 'Dette er en feilmelding' },
  },
});
