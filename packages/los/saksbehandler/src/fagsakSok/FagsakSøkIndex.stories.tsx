import { HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
import { FagsakSøkIndex } from './FagsakSøkIndex';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'søk/FagsakSøkIndex',
  component: FagsakSøkIndex,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.post('RESERVER_OPPGAVE', () =>
        HttpResponse.json({ erReservert: true, erReservertAvInnloggetBruker: true }),
      ),
      mockHttp.post('SØK_FAGSAK', () => HttpResponse.json([])),
      mockHttp.get('OPPGAVER_FOR_FAGSAKER', () => HttpResponse.json([])),
      mockHttp.get('HENT_RESERVASJONSSTATUS', () => HttpResponse.json({ erReservert: false })),
    );
  },

  args: {
    åpneFagsak: action('åpneFagsak'),
    kanSaksbehandle: true,
  },
});

export const Default = meta.story();
