import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import dayjs from 'dayjs';
import { http, HttpResponse } from 'msw';

import { withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { LosUrlFelles } from '../api/fplosFellesApi';
import { EndreReservasjonDato } from './EndreReservasjonDato';

const meta = preview.meta({
  title: 'los/EndreReservasjonDato',
  component: EndreReservasjonDato,
  decorators: [withQueryClient],

  beforeEach({ msw }) {
    msw.use(http.post(LosUrlFelles.ENDRE_OPPGAVERESERVASJON, () => HttpResponse.json({})));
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
