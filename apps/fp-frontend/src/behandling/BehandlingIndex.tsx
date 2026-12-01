import { Suspense, useCallback, useMemo, useState } from 'react';
import { type Location, type NavigateFunction, useLocation, useNavigate, useParams } from 'react-router';

import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { replaceNorwegianCharacters } from '@navikt/ft-utils';
import { useQuery } from '@tanstack/react-query';

import { ErrorBoundary, useRestApiErrorDispatcher } from '@navikt/fp-app-felles';
import type { Behandling } from '@navikt/fp-types';
import { notEmpty } from '@navikt/fp-utils';

import { getFaktaLocation, getLocationWithDefaultProsessStegAndFakta, getProsessStegLocation } from '../app/paths';
import { getAccessRights } from '../app/util/access';
import { initFetchOptions, useFagsakApi } from '../data/fagsakApi';
import { useBehandlingPollingOperasjoner } from '../data/polling/useBehandlingPollingOperasjoner';
import { FagsakData } from '../fagsak/FagsakData';
import { BehandlingPanelerIndex } from './BehandlingPanelerIndex';
import { BehandlingDataProvider } from './felles/context/BehandlingDataContext';
import { useFeltFeilFraLagring } from './felles/context/useFeltFeilFraLagring';
import { lazyNamedWithRetry } from './lazyUtils';
import { useErMontert } from './useErMontert';

const BehandlingPapirsoknadIndex = lazyNamedWithRetry<Record<never, never>, 'BehandlingPapirsoknadIndex'>(
  () => import('./papirsoknad/BehandlingPapirsoknadIndex'),
  'BehandlingPapirsoknadIndex',
);

interface Props {
  behandling?: Behandling;
  setBehandling: (behandling: Behandling) => void;
  hentOgSettBehandling: () => void;
  fagsakData: FagsakData;
}

/**
 * BehandlingIndex
 *
 * Er rot for for den delen av hovedvinduet som har innhold for en valgt behandling.
 */
export const BehandlingIndex = ({ behandling, setBehandling, hentOgSettBehandling, fagsakData }: Props) => {
  const params = useParams<{ behandlingUuid: string }>();
  const behandlingUuid = params['behandlingUuid']!;

  if (!behandling || behandling.uuid !== behandlingUuid) {
    return <LoadingPanel />;
  }

  return (
    <BehandlingIndexWrapper
      behandling={behandling}
      setBehandling={setBehandling}
      hentOgSettBehandling={hentOgSettBehandling}
      fagsakData={fagsakData}
    />
  );
};

interface BehandlingIndexWrapperProps {
  behandling: Behandling;
  setBehandling: (behandling: Behandling) => void;
  hentOgSettBehandling: () => void;
  fagsakData: FagsakData;
}

const BehandlingIndexWrapper = ({
  behandling,
  setBehandling,
  hentOgSettBehandling,
  fagsakData,
}: BehandlingIndexWrapperProps) => {
  const { addErrorMessage } = useRestApiErrorDispatcher();

  const initFetchQuery = useQuery(initFetchOptions());

  const fagsak = fagsakData.getFagsak();
  const innloggetBruker = notEmpty(initFetchQuery.data).innloggetBruker;
  const rettigheter = useMemo(
    () => getAccessRights(innloggetBruker, fagsak.status, behandling.status, behandling.type),
    [innloggetBruker, fagsak.status, behandling.status, behandling.type],
  );

  const [skalOppdatereEtterBekreftelseAvAp, setSkalOppdatereEtterBekreftelseAvAp] = useState(true);

  const { lagreAksjonspunkter: lagreAksjonspunkterUtenFeltFeil, lagreOverstyrteAksjonspunkter } =
    useBehandlingPollingOperasjoner(behandling, oppdatertBehandling => {
      if (skalOppdatereEtterBekreftelseAvAp) {
        setBehandling(oppdatertBehandling);
      }
    });

  const { feltFeil, lagreAksjonspunkter } = useFeltFeilFraLagring(behandling, lagreAksjonspunkterUtenFeltFeil);

  const fagsakApi = useFagsakApi();
  const { data: kodeverk } = useQuery(fagsakApi.kodeverkOptions());

  const navigate = useNavigate();
  const location = useLocation();
  // Lagring og polling kan bli ferdig etter at brukeren har byttet behandling. Da skal ikke URL-en oppdateres.
  const erMontertRef = useErMontert();
  const oppdaterProsessStegOgFaktaPanelIUrl = useCallback(
    (prosessStegId?: string, faktaPanelId?: string) => {
      if (erMontertRef.current) {
        getOppdaterProsessStegOgFaktaPanelIUrl(location, navigate)(prosessStegId, faktaPanelId);
      }
    },
    [location, navigate, erMontertRef],
  );

  if (kodeverk === undefined) {
    return <LoadingPanel />;
  }

  const erPapirsøknad = 'aktivPapirsøknad' in behandling && behandling.aktivPapirsøknad;

  return (
    <BehandlingDataProvider
      behandling={behandling}
      alleBehandlinger={fagsakData.getAlleBehandlinger()}
      fagsak={fagsak}
      rettigheter={rettigheter}
      alleKodeverk={kodeverk}
      lagreAksjonspunkter={lagreAksjonspunkter}
      lagreOverstyrteAksjonspunkter={lagreOverstyrteAksjonspunkter}
      feltFeil={feltFeil}
      setSkalOppdatereEtterBekreftelseAvAp={setSkalOppdatereEtterBekreftelseAvAp}
      hentOgSettBehandling={hentOgSettBehandling}
      oppdaterProsessStegOgFaktaPanelIUrl={oppdaterProsessStegOgFaktaPanelIUrl}
    >
      <>
        {erPapirsøknad && (
          <Suspense fallback={<LoadingPanel />}>
            <ErrorBoundary key={behandling.uuid} errorMessageCallback={addErrorMessage}>
              <BehandlingPapirsoknadIndex />
            </ErrorBoundary>
          </Suspense>
        )}
        {!erPapirsøknad && (
          <ErrorBoundary key={behandling.uuid} errorMessageCallback={addErrorMessage}>
            <BehandlingPanelerIndex />
          </ErrorBoundary>
        )}
      </>
    </BehandlingDataProvider>
  );
};

const getOppdaterProsessStegOgFaktaPanelIUrl =
  (location: Location, navigate: NavigateFunction) =>
  (prosessStegId?: string, faktaPanelId?: string): void => {
    let newLocation;
    if (prosessStegId === 'default') {
      newLocation = getLocationWithDefaultProsessStegAndFakta(location);
    } else if (prosessStegId) {
      newLocation = getProsessStegLocation(location)(formatName(prosessStegId));
    } else {
      newLocation = getProsessStegLocation(location)();
    }

    if (faktaPanelId === 'default') {
      newLocation = getFaktaLocation(newLocation)('default');
    } else if (faktaPanelId) {
      newLocation = getFaktaLocation(newLocation)(formatName(faktaPanelId));
    } else {
      newLocation = getFaktaLocation(newLocation)();
    }

    void navigate(newLocation);
  };

const formatName = (bpName = ''): string => replaceNorwegianCharacters(bpName.toLowerCase());
