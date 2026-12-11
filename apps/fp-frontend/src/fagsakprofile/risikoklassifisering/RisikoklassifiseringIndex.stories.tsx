import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import type { ReactRenderer } from '@storybook/react';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { getCleanUrlString } from 'msw/utils/get-clean-url-string';
import { action } from 'storybook/actions';
import type { DecoratorFunction } from 'storybook/internal/types';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  alleKodeverk,
  alleKodeverkTilbakekreving,
  getIntlDecorator,
  lagAksjonspunkt,
  lagFagsak,
  withQueryClient,
  withRouter,
} from '@navikt/fp-storybook-utils';
import type { BehandlingFpSak } from '@navikt/fp-types';
import { notEmpty } from '@navikt/fp-utils';

import preview from '../../../.storybook/preview';
import { initFetchFpsak, initFetchFptilbake } from '../../../.storybook/testdata';
import {
  FagsakRel,
  FagsakUrl,
  initFetchFpTilbakeOptions,
  initFetchOptions,
  useFagsakApi,
  wrapUrl,
} from '../../data/fagsakApi';
import { RequestPendingProvider } from '../../data/polling/RequestPendingContext';
import { FagsakData } from '../../fagsak/FagsakData';
import { RisikoklassifiseringIndex } from './RisikoklassifiseringIndex';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const withRequestPendingProvider: DecoratorFunction<ReactRenderer> = Story => {
  return (
    <RequestPendingProvider>
      <Story />
    </RequestPendingProvider>
  );
};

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

const FAGSAK = lagFagsak({
  saksnummer: '123',
  behandlinger: [
    {
      versjon: 2,
      uuid: '1',
      behandlingPåVent: false,
      type: 'BT-004',
      status: 'UTRED',
      behandlendeEnhetId: '2323',
      behandlendeEnhetNavn: 'Nav Vikafossen',
      aktivPapirsøknad: false,
      behandlingTillatteOperasjoner: {
        behandlingFraBeslutter: false,
        behandlingKanSendeMelding: true,
        behandlingTilGodkjenning: false,
        behandlingKanBytteEnhet: true,
        behandlingKanHenlegges: true,
        behandlingKanGjenopptas: false,
        behandlingKanOpnesForEndringer: true,
        behandlingKanSettesPaVent: true,
        vergeBehandlingsmeny: 'OPPRETT',
        uuid: '',
        behandlingKanMerkesHaster: false,
      },
      kontrollResultat: {
        kontrollresultat: 'HOY',
      },
      risikoAksjonspunkt: lagAksjonspunkt(AksjonspunktKode.VURDER_FARESIGNALER, {
        kanLoses: false,
      }),

      opprettet: '',

      gjeldendeVedtak: false,

      klageTilbakekreving: false,

      behandlingHenlagt: false,

      språkkode: '-',

      toTrinnsBehandling: false,

      ugunstAksjonspunkt: false,

      behandlingÅrsaker: [],
      vilkår: [],
      links: [],
      brevmaler: [],
      totrinnskontrollÅrsaker: [],
    },
  ],
  relasjonsRolleType: '-',
  aktørId: '',
  dekningsgrad: 0,
  bruker: {
    navn: '',
    fødselsnummer: '',
    kjønn: '-',
    fødselsdato: '',
    dødsdato: undefined,
    språkkode: '-',
  },
  kontrollResultat: {
    kontrollresultat: 'IKKE_KLASSIFISERT',
  },
});

const meta = preview.meta({
  title: 'fagsak/RisikoklassifiseringIndex',
  decorators: [withIntl, withRouter, withQueryClient, withRequestPendingProvider],
  component: RisikoklassifiseringIndex,

  beforeEach({ msw }) {
    msw.use(
      http.get(FagsakUrl.INIT_FETCH, () => HttpResponse.json(initFetchFpsak)),
      http.get(FagsakUrl.INIT_FETCH_FPTILBAKE, () => HttpResponse.json(initFetchFptilbake)),
      http.get(getHref(FagsakRel.KODEVERK), () => HttpResponse.json(alleKodeverk)),
      http.get(getHref(FagsakRel.KODEVERK_FPTILBAKE), () => HttpResponse.json(alleKodeverkTilbakekreving)),
      http.get(getHref(FagsakRel.KAN_TILBAKEKREVING_OPPRETTES), () => HttpResponse.json(false)),
      http.get(getHref(FagsakRel.KAN_TILBAKEKREVING_REVURDERING_OPPRETTES), () => HttpResponse.json(false)),
    );
  },

  args: {
    setBehandling: action('button-click'),
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const { status } = useQuery(initFetchOptions());
    const { status: fpTilbakeStatus } = useQuery(initFetchFpTilbakeOptions());
    const { kodeverkOptions, fptilbake } = useFagsakApi();
    const { data: kodeverk } = useQuery(kodeverkOptions(status === 'success'));
    const { data: kodeverkFpTilbake } = useQuery(fptilbake.kodeverkOptions(fpTilbakeStatus === 'success'));

    return kodeverk && kodeverkFpTilbake ? <RisikoklassifiseringIndex {...props} /> : <LoadingPanel />;
  },
});

export const FaresignalerOppdaget = meta.story({
  args: {
    fagsakData: new FagsakData(FAGSAK),
    behandling: {
      uuid: '1',
      versjon: 1,
      aksjonspunkt: [],
      aktivPapirsøknad: false,
      behandlendeEnhetId: '4820',
      behandlendeEnhetNavn: 'NAV Familie- og pensjonsytelser Oslo 1',
      behandlingHenlagt: false,
      behandlingPåVent: false,
      behandlingÅrsaker: [],
      harSattEndringsdato: false,
      harSøknad: true,
      id: 1,
      links: [],
      opprettet: '2020-01-01',
      språkkode: 'NB',
      status: 'UTRED',
      type: 'BT-002',
      vilkår: [],
    } satisfies BehandlingFpSak,
  },
});

export const VenterPåFaresignalerNårBehandlingIkkeErValgt = meta.story({
  args: {
    fagsakData: new FagsakData(FAGSAK),
  },
});
