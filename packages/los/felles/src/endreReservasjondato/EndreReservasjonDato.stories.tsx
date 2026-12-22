import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import dayjs from 'dayjs';
import { HttpResponse } from 'msw';

import { withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
import { EndreReservasjonDato } from './EndreReservasjonDato';

const meta = preview.meta({
  title: 'los/EndreReservasjonDato',
  component: EndreReservasjonDato,
  decorators: [withQueryClient],

  beforeEach({ msw }) {
    msw.use(mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })));
  },

  args: {
    oppgaveId: 123,
    invalidateQueryKeys: [],
    reservertTilTidspunkt: dayjs().add(1, 'week').format(ISO_DATE_FORMAT),
  },

  render: props => {
    return <EndreReservasjonDato {...props} />;
  },
});

export const Default = meta.story();
