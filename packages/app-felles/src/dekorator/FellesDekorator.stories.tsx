import { action } from 'storybook/actions';

import type { DekoratorLenke } from '@navikt/fp-sak-dekorator';

import preview from '../../.storybook/preview';
import { FellesDekorator } from './FellesDekorator';

const interneLenker: DekoratorLenke[] = [
  {
    tekst: 'Dette er en lenke',
    callback: () => action('Lenke klikket: Foreldrepenger'),
  },
];

const meta = preview.meta({
  title: 'FellesDekorator',
  component: FellesDekorator,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    tittel: 'Svangerskap, fødsel og adopsjon',
    interneLenker,
    ansattnavn: 'Ola Nordmann',
    queryStrings: {
      errorcode: undefined,
      errormessage: undefined,
    },
    setSiteHeight: () => {},
    gotToAppRoot: () => {},
    crashMessage: undefined,
    hideErrorMessages: false,
    theme: 'light',
    setTheme: action('setTheme'),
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
