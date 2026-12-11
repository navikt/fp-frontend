import { action } from 'storybook/actions';

import { SoknadData } from '@navikt/fp-papirsoknad-ui-komponenter';
import { alleKodeverk, getIntlDecorator, withRouter } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { ForeldrepengerPapirsoknadIndex } from './ForeldrepengerPapirsoknadIndex';

import messages from '../../i18n/nb_NO.json';

const meta = preview.meta({
  component: ForeldrepengerPapirsoknadIndex,
  decorators: [withRouter, getIntlDecorator(messages)],
  args: {
    readOnly: false,
    alleKodeverk: alleKodeverk,
    onSubmit: values => {
      action('onSubmit')(values);
      return Promise.resolve();
    },
    onSubmitUfullstendigsoknad: () => {
      action('onSubmitUfullstendigsoknad')();
      return Promise.resolve();
    },
    erEndringssøknad: false,
    fagsakPersonnummer: '12345678910',
  },
});

export const ForMorVedFødsel = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'FODSL', 'MOR'),
  },
});

export const ForMorVedAdopsjon = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'ADPSJN', 'MOR'),
  },
});

export const ForMorVedOmsorg = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'OMSRGO', 'MOR'),
  },
});

export const ForFarVedFødsel = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'FODSL', 'FAR'),
  },
});

export const Endringssøknad = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'FODSL', 'FAR'),
    erEndringssøknad: true,
  },
});
