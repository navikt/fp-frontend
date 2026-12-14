import { useState } from 'react';

import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import type { Decorator } from '@storybook/react';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { getCleanUrlString } from 'msw/utils/get-clean-url-string';
import { action } from 'storybook/actions';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { LosUrl } from '@navikt/fp-los-saksbehandler';
import {
  alleKodeverk,
  alleKodeverkTilbakekreving,
  getIntlDecorator,
  lagAksjonspunkt,
  lagFagsak,
  lagFagsakBehandling,
  withQueryClient,
  withRouter,
} from '@navikt/fp-storybook-utils';
import type { BehandlingTillatteOperasjoner } from '@navikt/fp-types';
import { notEmpty } from '@navikt/fp-utils';

import preview from '../../.storybook/preview';
import { initFetchFpsak, initFetchFptilbake, oppgaverForFagsaker } from '../../.storybook/testdata';
import {
  FagsakRel,
  FagsakUrl,
  initFetchFpTilbakeOptions,
  initFetchOptions,
  useFagsakApi,
  wrapUrl,
} from '../data/fagsakApi';
import { FagsakData } from '../fagsak/FagsakData';
import { BEHANDLING_SNARVEG_IDER } from '../snarveger/snarvegDefinisjoner';
import { SnarvegerProvider, useRegistrerSnarveg } from '../snarveger/SnarvegerContext';
import { useGlobalSnarveger } from '../snarveger/useGlobalSnarveger';
import { FagsakProfileIndex } from './FagsakProfileIndex';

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

const TILLATTE_OPERASJONER = {
  behandlingFraBeslutter: false,
  behandlingKanBytteEnhet: true,
  behandlingKanGjenopptas: false,
  behandlingKanHenlegges: true,
  behandlingKanMerkesHaster: false,
  behandlingKanOpnesForEndringer: true,
  behandlingKanSendeMelding: true,
  behandlingKanSettesPaVent: true,
  behandlingTilGodkjenning: false,
  vergeBehandlingsmeny: 'OPPRETT',
  uuid: '',
} satisfies BehandlingTillatteOperasjoner;

const ALLE_BEHANDLINGER = [
  lagFagsakBehandling({
    uuid: '1',
    type: 'BT-002',
    status: 'AVSLU',
    behandlendeEnhetId: '2323',
    behandlendeEnhetNavn: 'Nav Vikafossen',
    opprettet: '2024-01-02T00:54:25.455',
    språkkode: '-',
    behandlingTillatteOperasjoner: TILLATTE_OPERASJONER,
  }),
  lagFagsakBehandling({
    uuid: '2',
    type: 'BT-004',
    behandlendeEnhetId: '2323',
    behandlendeEnhetNavn: 'Nav Vikafossen',
    opprettet: '2024-08-02T00:54:25.455',
    kontrollResultat: { kontrollresultat: 'HOY' },
    risikoAksjonspunkt: lagAksjonspunkt(AksjonspunktKode.VURDER_FARESIGNALER, { kanLoses: false }),
    språkkode: '-',
    behandlingTillatteOperasjoner: TILLATTE_OPERASJONER,
  }),
];

const FAGSAK = lagFagsak({
  saksnummer: '123',
  bruker: {
    navn: 'Espen Utvikler',
    fødselsnummer: '020400242344',
    kjønn: 'M',
    fødselsdato: '2000-01-01',

    språkkode: '-',
  },
  behandlinger: ALLE_BEHANDLINGER,
  relasjonsRolleType: '-',
  aktørId: '',
  dekningsgrad: 0,
  kontrollResultat: {
    kontrollresultat: 'IKKE_KLASSIFISERT',
  },
});

const meta = preview.meta({
  title: 'fagsak/FagsakProfileIndex',
  decorators: [withIntl, withRouter, withQueryClient],
  component: FagsakProfileIndex,

  beforeEach({ msw }) {
    msw.use(
      http.get(FagsakUrl.INIT_FETCH, () => HttpResponse.json(initFetchFpsak)),
      http.get(FagsakUrl.INIT_FETCH_FPTILBAKE, () => HttpResponse.json(initFetchFptilbake)),
      http.get(getHref(FagsakRel.KODEVERK), () => HttpResponse.json(alleKodeverk)),
      http.get(getHref(FagsakRel.KODEVERK_FPTILBAKE), () => HttpResponse.json(alleKodeverkTilbakekreving)),
      http.get(getHref(FagsakRel.KAN_TILBAKEKREVING_OPPRETTES), () => HttpResponse.json(false)),
      http.get(getHref(FagsakRel.KAN_TILBAKEKREVING_REVURDERING_OPPRETTES), () => HttpResponse.json(false)),
      http.get(LosUrl.OPPGAVER_FOR_FAGSAKER, () => HttpResponse.json(oppgaverForFagsaker)),
    );
  },

  args: {
    setBehandling: action('button-click'),
    hentOgSettBehandling: action('button-click'),
    toggleSideMeny: action('button-click'),
    visSideMeny: true,
    visUtvidetBehandlingDetaljer: false,
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const { status } = useQuery(initFetchOptions());
    const { status: fpTilbakeStatus } = useQuery(initFetchFpTilbakeOptions());
    const { kodeverkOptions, fptilbake } = useFagsakApi();
    const { data: kodeverk } = useQuery(kodeverkOptions(status === 'success'));
    const { status: kodeverkFpTilbakeStatus } = useQuery(fptilbake.kodeverkOptions(fpTilbakeStatus === 'success'));

    return kodeverk && kodeverkFpTilbakeStatus !== 'pending' ? <FagsakProfileIndex {...props} /> : <LoadingPanel />;
  },
});

export const BehandlingErValgt = meta.story({
  args: {
    fagsakData: new FagsakData(FAGSAK),
    behandlingUuid: '1',
  },
});

export const ReservertAvAnnenSaksbehandler = meta.story({
  decorators: [
    Story => (
      <div className="w-140 max-w-full">
        <Story />
      </div>
    ),
  ],
  args: {
    fagsakData: new FagsakData({ ...FAGSAK, dekningsgrad: 100 }),
    behandlingUuid: '1',
  },
  beforeEach({ msw }) {
    const oppgave = oppgaverForFagsaker[0]!;
    msw.use(
      http.get(LosUrl.OPPGAVER_FOR_FAGSAKER, () =>
        HttpResponse.json([
          {
            ...oppgave,
            saksnummer: FAGSAK.saksnummer,
            behandlingId: '1',
            reservasjonStatus: {
              ...oppgave.reservasjonStatus,
              erReservertAvInnloggetBruker: false,
              reservertAvNavn: 'Anne Marie Johansen Berg Kristiansen',
            },
          },
        ]),
      ),
    );
  },
});

export const BehandlingErIkkeValgt = meta.story({
  args: {
    fagsakData: new FagsakData(FAGSAK),
  },
});

export const BehandlingMedSnarveger = meta.story({
  args: BehandlingErValgt.input.args,
  decorators: [
    Story => (
      <SnarvegerProvider>
        <SnarvegLytter />
        <Story />
      </SnarvegerProvider>
    ),
  ],
});

export const BehandlingMedUtvidedeDetaljer = meta.story({
  args: BehandlingErValgt.input.args,
  decorators: [
    (Story, context) => (
      <SnarvegerProvider>
        <SnarvegLytter />
        <UtvidedeDetaljer Story={Story} args={context.args} />
      </SnarvegerProvider>
    ),
  ],
});

export const FptilbakeKodeverkManglar = meta.story({
  beforeEach({ msw }) {
    msw.use(http.get(getHref(FagsakRel.KODEVERK_FPTILBAKE), () => new HttpResponse(null, { status: 500 })));
  },
  args: {
    fagsakData: new FagsakData({
      ...FAGSAK,
      behandlinger: [
        ...ALLE_BEHANDLINGER,
        lagFagsakBehandling({
          uuid: '3',
          type: 'BT-007',
          behandlendeEnhetId: '2323',
          behandlendeEnhetNavn: 'Nav Vikafossen',
          opprettet: '2024-09-02T00:54:25.455',
          språkkode: '-',
          behandlingTillatteOperasjoner: TILLATTE_OPERASJONER,
        }),
      ],
    }),
  },
});

const SnarvegLytter = () => {
  useGlobalSnarveger();
  return null;
};

const UtvidedeDetaljer = ({
  Story,
  args,
}: {
  Story: Parameters<Decorator>[0];
  args: Parameters<Decorator>[1]['args'];
}) => {
  const [utvidet, setUtvidet] = useState(true);
  useRegistrerSnarveg(BEHANDLING_SNARVEG_IDER.UTVID_DETALJER, () => setUtvidet(false));
  return <Story args={{ ...args, visUtvidetBehandlingDetaljer: utvidet }} />;
};
