import { HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
import { FlyttReservasjonModal } from './FlyttReservasjonModal';

const meta = preview.meta({
  title: 'los/FlyttReservasjonModal',
  component: FlyttReservasjonModal,
  decorators: [withQueryClient],

  beforeEach({ msw }) {
    msw.use(mockHttp.post('FLYTT_RESERVASJON', () => HttpResponse.json({ erReservert: true })));
  },

  args: {
    oppgaveId: 123,
    invalidateQueryKeys: [],
    closeModal: action('closeModal'),
    tilgjengeligeSaksbehandlere: [
      {
        navn: 'Espen Utvikler',
        brukerIdent: 'P123456',
        ansattAvdeling: 'Avdeling A',
      },
      {
        navn: 'Kari Konsulent',
        brukerIdent: 'S12345',
        ansattAvdeling: 'Avdeling B',
      },
    ],
    isLoadingSaksbehandlere: false,
  },
});

export const Default = meta.story({
  args: {},
});
