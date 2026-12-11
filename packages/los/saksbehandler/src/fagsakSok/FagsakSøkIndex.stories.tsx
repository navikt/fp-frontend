import { http, HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { LosUrl } from '../data/fplosSaksbehandlerApi';
import { FagsakSøkIndex } from './FagsakSøkIndex';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'søk/FagsakSøkIndex',
  component: FagsakSøkIndex,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      http.post(LosUrl.RESERVER_OPPGAVE, () =>
        HttpResponse.json({ erReservert: true, erReservertAvInnloggetBruker: true }),
      ),
      http.post(LosUrl.SØK_FAGSAK, () => HttpResponse.json({})),
      http.get(LosUrl.OPPGAVER_FOR_FAGSAKER, () => HttpResponse.json([])),
      http.get(LosUrl.HENT_RESERVASJONSSTATUS, () => HttpResponse.json({ erReservert: false })),
    );
  },

  args: {
    åpneFagsak: action('åpneFagsak'),
    kanSaksbehandle: true,
  },
});

export const Default = meta.story();
