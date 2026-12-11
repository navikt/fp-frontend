import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { getCleanUrlString } from 'msw/utils/get-clean-url-string';
import { action } from 'storybook/actions';

import {
  alleKodeverk,
  alleKodeverkTilbakekreving,
  getIntlDecorator,
  lagFagsak,
  lagFagsakBehandling,
  withQueryClient,
  withRouter,
} from '@navikt/fp-storybook-utils';
import { notEmpty } from '@navikt/fp-utils';

import preview from '../../.storybook/preview';
import { initFetchFpsak, initFetchFptilbake } from '../../.storybook/testdata';
import {
  FagsakRel,
  FagsakUrl,
  initFetchFpTilbakeOptions,
  initFetchOptions,
  useFagsakApi,
  wrapUrl,
} from '../data/fagsakApi';
import { FagsakData } from '../fagsak/FagsakData';
import { BehandlingMenuIndex } from './BehandlingMenuIndex';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const getHref = (rel: string) =>
  getCleanUrlString(
    wrapUrl(
      notEmpty(
        initFetchFpsak.links.find(link => link.rel === rel) ??
          initFetchFpsak.sakLinks.find(link => link.rel === rel) ??
          initFetchFptilbake.links.find(link => link.rel === rel) ??
          initFetchFptilbake.sakLinks.find(link => link.rel === rel),
      ).href,
    ),
  );

const ALLE_BEHANDLINGER = [
  lagFagsakBehandling({
    versjon: 2,
    uuid: '1',
    type: 'BT-004',
    behandlendeEnhetId: '2323',
    behandlendeEnhetNavn: 'Nav Vikafossen',
    behandlingTillatteOperasjoner: {
      behandlingFraBeslutter: false,
      behandlingKanBytteEnhet: true,
      behandlingKanGjenopptas: false,
      behandlingKanHenlegges: true,
      behandlingKanMerkesHaster: true,
      behandlingKanOpnesForEndringer: true,
      behandlingKanSendeMelding: true,
      behandlingKanSettesPaVent: true,
      behandlingTilGodkjenning: false,
      vergeBehandlingsmeny: 'OPPRETT',
    },
  }),
];

const FAGSAK = lagFagsak({ saksnummer: '123', behandlinger: ALLE_BEHANDLINGER });

const HANDLERS = [
  http.get(FagsakUrl.INIT_FETCH_FPTILBAKE, () => HttpResponse.json(initFetchFptilbake)),
  http.get(getHref(FagsakRel.KODEVERK), () => HttpResponse.json(alleKodeverk)),
  http.get(getHref(FagsakRel.KODEVERK_FPTILBAKE), () => HttpResponse.json(alleKodeverkTilbakekreving)),
  http.get(getHref(FagsakRel.KAN_TILBAKEKREVING_OPPRETTES), () => HttpResponse.json(false)),
  http.get(getHref(FagsakRel.KAN_TILBAKEKREVING_REVURDERING_OPPRETTES), () => HttpResponse.json(false)),
  http.post(getHref(FagsakRel.ENDRE_SAK_MARKERING), () => new HttpResponse(null, { status: 200 })),
];

const meta = preview.meta({
  title: 'fagsak/BehandlingMenuIndex',
  decorators: [withIntl, withRouter, withQueryClient],
  component: BehandlingMenuIndex,

  beforeEach({ msw }) {
    msw.use(
      ...HANDLERS,
      http.get(FagsakUrl.INIT_FETCH, () => HttpResponse.json(initFetchFpsak)),
    );
  },

  args: {
    setBehandling: action('button-click'),
    hentOgSettBehandling: action('button-click'),
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const { status } = useQuery(initFetchOptions());
    const { status: fpTilbakeStatus } = useQuery(initFetchFpTilbakeOptions());
    const { kodeverkOptions, fptilbake } = useFagsakApi();
    const { data: kodeverk } = useQuery(kodeverkOptions(status === 'success'));
    const { data: kodeverkFpTilbake } = useQuery(fptilbake.kodeverkOptions(fpTilbakeStatus === 'success'));

    return kodeverk && kodeverkFpTilbake ? <BehandlingMenuIndex {...props} /> : <LoadingPanel />;
  },
});

export const ValgNårBehandlingErValgt = meta.story({
  args: {
    fagsakData: new FagsakData(FAGSAK),
    behandlingUuid: '1',
  },
});

export const ValgNårBehandlingIkkeErValgt = meta.story({
  args: {
    fagsakData: new FagsakData(FAGSAK),
  },
});

export const ValgNårVeileder = meta.story({
  beforeEach({ msw }) {
    msw.use(
      ...HANDLERS,
      http.get(FagsakUrl.INIT_FETCH, () =>
        HttpResponse.json({
          ...initFetchFpsak,
          innloggetBruker: { ...initFetchFpsak.innloggetBruker, kanVeilede: true },
        }),
      ),
    );
  },

  args: {
    behandlingUuid: '1',
    fagsakData: new FagsakData({
      ...FAGSAK,
      behandlinger: [
        {
          ...ALLE_BEHANDLINGER[0]!,
          behandlingTillatteOperasjoner: {
            uuid: '1',
            behandlingFraBeslutter: false,
            behandlingKanSendeMelding: false,
            behandlingTilGodkjenning: false,
            behandlingKanBytteEnhet: false,
            behandlingKanHenlegges: false,
            behandlingKanGjenopptas: false,
            behandlingKanOpnesForEndringer: false,
            behandlingKanSettesPaVent: false,
            behandlingKanMerkesHaster: true,
            vergeBehandlingsmeny: 'SKJUL',
          },
        },
      ],
    }),
  },
});
