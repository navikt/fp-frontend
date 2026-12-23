import { HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../../../../.storybook/preview';
import { mockHttp } from '../../../../../../testdata/mockHttp';
import { NotatModal } from './NotatModal';

import messages from '../../../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'behandlingskoer/NotatModal',
  component: NotatModal,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(mockHttp.post('FLYTT_RESERVASJON', () => HttpResponse.json({ erReservert: true })));
  },

  args: {
    oppgaveId: 123,
    brukerIdent: 'T232332',
    closeModal: action('closeModal'),
  },
});

export const Default = meta.story();
