import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { getCleanUrlString } from 'msw/utils/get-clean-url-string';
import { action } from 'storybook/actions';

import {
  alleKodeverk,
  alleKodeverkTilbakekreving,
  getIntlDecorator,
  withQueryClient,
  withRouter,
} from '@navikt/fp-storybook-utils';
import { notEmpty } from '@navikt/fp-utils';

import preview from '../../../.storybook/preview';
import { fagsakFullFpsak, initFetchFpsak, initFetchFptilbake } from '../../../.storybook/testdata';
import { FagsakRel, FagsakUrl, initFetchOptions, useFagsakApi, wrapUrl } from '../../data/fagsakApi';
import { UtvidEllerMinskKnapp } from '../UtvidEllerMinskKnapp';
import { HistorikkIndex } from './HistorikkIndex';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const getHref = (rel: string) =>
  getCleanUrlString(
    wrapUrl(
      notEmpty(
        initFetchFpsak.links.find(link => link.rel === rel) ?? initFetchFptilbake.links.find(link => link.rel === rel),
      ).href,
    ),
  );

const meta = preview.meta({
  title: 'fagsak/HistorikkIndex',
  decorators: [withIntl, withRouter, withQueryClient],
  component: HistorikkIndex,

  beforeEach({ msw }) {
    msw.use(
      http.get(FagsakUrl.INIT_FETCH, () => HttpResponse.json(initFetchFpsak)),
      http.get(FagsakUrl.INIT_FETCH_FPTILBAKE, () => HttpResponse.json(initFetchFptilbake)),
      http.get(getHref(FagsakRel.KODEVERK), () => HttpResponse.json(alleKodeverk)),
      http.get(getHref(FagsakRel.KODEVERK_FPTILBAKE), () => HttpResponse.json(alleKodeverkTilbakekreving)),
    );
  },

  args: {
    saksnummer: '1',
    toggleVisUtvidetBehandlingDetaljerKnapp: (
      <UtvidEllerMinskKnapp
        toggleVisUtvidetBehandlingDetaljer={action('button-click')}
        visUtvidetBehandlingDetaljer={false}
      />
    ),
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const { status } = useQuery(initFetchOptions());
    const { kodeverkOptions } = useFagsakApi();
    const { data: kodeverk } = useQuery(kodeverkOptions(status === 'success'));

    return kodeverk ? <HistorikkIndex {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story({
  args: {
    behandlingUuid: 'a47091ce-638c-403a-8ef9-b4419b4d4313',
    historikkinnslagFpSak: fagsakFullFpsak.historikkinnslag,
  },
});
