import { action } from 'storybook/actions';

import { alleKodeverk, promiseAction } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { MenyVergeIndex } from './MenyVergeIndex';

const meta = preview.meta({
  title: 'sak-meny/verge',
  component: MenyVergeIndex,
  args: {
    alleKodeverk: alleKodeverk,
    lukkModal: action('onLukkModal'),
    opprettVerge: promiseAction('onOpprettVerge'),
    fjernVerge: promiseAction('onFjernVerge'),
  },
});

export const LeggeTilVerge = meta.story({
  args: {
    type: 'OPPRETT',
    verge: undefined,
  },
});

export const FjerneVerge = meta.story({
  args: {
    type: 'FJERN',
    verge: {
      vergeType: 'ADVOKAT',
      navn: 'Ola Nordmann',
      organisasjonsnummer: '123456789',
      gyldigFom: '2025-01-01',
      gyldigTom: '2025-12-31',
    },
  },
});
