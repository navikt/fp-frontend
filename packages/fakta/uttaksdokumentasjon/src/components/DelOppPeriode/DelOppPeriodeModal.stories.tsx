import { action } from 'storybook/actions';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { DelOppPeriodeModal } from './DelOppPeriodeModal';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'fakta/fakta-uttaksdokumentasjon-del-opp-periode-modal',
  component: DelOppPeriodeModal,
  decorators: [withIntl],
  args: {
    submit: action('button-click'),
    cancel: action('button-click'),
    periode: {
      fom: '2022-11-01',
      tom: '2022-11-23',
      type: 'UTSETTELSE',
      årsak: 'INNLEGGELSE_SØKER',
      aktivitetskravGrunnlag: [],
    },
  },
});

export const VisModalForÅDeleOppPeriode = meta.story();
