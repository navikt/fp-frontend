import { useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { createPath, type Location, Navigate, useLocation, useMatch, useNavigate } from 'react-router';

import { HStack, VStack } from '@navikt/ds-react';
import { useQuery } from '@tanstack/react-query';

import { ErrorBoundary, useRestApiErrorDispatcher } from '@navikt/fp-app-felles';
import { ReservasjonsstatusPanel } from '@navikt/fp-los-saksbehandler';
import { type BehandlingVelgerHandle, BehandlingVelgerSakIndex } from '@navikt/fp-sak-behandling-velger';
import { FagsakProfilSakIndex } from '@navikt/fp-sak-fagsak-profil';
import { UkjentAdresseMeldingIndex } from '@navikt/fp-sak-ukjent-adresse';
import type { Behandling, Fagsak, FagsakBehandlingDto } from '@navikt/fp-types';
import { notEmpty } from '@navikt/fp-utils';

import { getLocationWithDefaultProsessStegAndFakta, pathToBehandling, pathToBehandlinger } from '../app/paths';
import { BehandlingMenuIndex } from '../behandlingmenu/BehandlingMenuIndex';
import { initFetchOptions, useFagsakApi } from '../data/fagsakApi';
import { useFpSakKodeverk } from '../data/useKodeverk';
import { FagsakData } from '../fagsak/FagsakData';
import { BEHANDLING_SNARVEG_IDER } from '../snarveger/snarvegDefinisjoner';
import { useRegistrerSnarveg, useSnarvegerContextValgfri } from '../snarveger/SnarvegerContext';
import { EksterneRessurser } from './EksterneRessurser';
import { RisikoklassifiseringIndex } from './risikoklassifisering/RisikoklassifiseringIndex';

import styles from './fagsakProfileIndex.module.css';

const findPathToBehandling = (saksnummer: string, location: Location, alleBehandlinger: FagsakBehandlingDto[]) => {
  if (alleBehandlinger.length === 1) {
    return getLocationWithDefaultProsessStegAndFakta({
      ...location,
      pathname: pathToBehandling(saksnummer, alleBehandlinger[0]?.uuid),
    });
  }
  return pathToBehandlinger(saksnummer);
};

const finnFagsakMarkeringTekst = (fagsak: Fagsak): string[] => {
  return fagsak.fagsakMarkeringer.map(m => m.kortNavn).filter(navn => !!navn);
};

interface Props {
  fagsakData: FagsakData;
  behandlingUuid?: string;
  behandling?: Behandling;
  setBehandling: (behandling: Behandling | undefined) => void;
  hentOgSettBehandling: () => void;
  visSideMeny: boolean;
  toggleSideMeny: () => void;
  visUtvidetBehandlingDetaljer: boolean;
}

export const FagsakProfileIndex = ({
  fagsakData,
  behandlingUuid,
  behandling,
  setBehandling,
  hentOgSettBehandling,
  visSideMeny,
  toggleSideMeny,
  visUtvidetBehandlingDetaljer,
}: Props) => {
  const intl = useIntl();
  const [showAll, setShowAll] = useState(false);

  const [forrigeBehandlingUuid, setForrigeBehandlingUuid] = useState(behandlingUuid);
  if (behandlingUuid !== forrigeBehandlingUuid) {
    setForrigeBehandlingUuid(behandlingUuid);
    setShowAll(false);
  }

  const behandlingsvelgerRef = useRef<BehandlingVelgerHandle>(null);
  const snarveger = useSnarvegerContextValgfri();

  useRegistrerSnarveg(BEHANDLING_SNARVEG_IDER.FOKUSER_BEHANDLINGSVELGER, () => {
    if (visUtvidetBehandlingDetaljer) {
      snarveger?.dispatch(BEHANDLING_SNARVEG_IDER.UTVID_DETALJER);
    }
    behandlingsvelgerRef.current?.focusSelected();
  });

  const api = useFagsakApi();
  const { data: alleFpSakKodeverk } = useQuery(api.kodeverkOptions());
  const { data: alleKodeverkFpTilbake } = useQuery(api.fptilbake.kodeverkOptions());

  const fagsak = fagsakData.getFagsak();
  const fagsakStatusMedNavn = notEmpty(useFpSakKodeverk('FagsakStatus').find(k => k.kode === fagsak.status));
  const fagsakYtelseTypeMedNavn = notEmpty(
    useFpSakKodeverk('FagsakYtelseType').find(k => k.kode === fagsak.fagsakYtelseType),
  );

  const initFetchQuery = useQuery(initFetchOptions());

  const location = useLocation();
  const navigate = useNavigate();

  const { sakLinks, innloggetBruker } = notEmpty(initFetchQuery.data);
  const arbeidstakerHref = sakLinks.find(l => l.rel === 'arbeidstaker-redirect')?.href;
  const ainntektHref = sakLinks.find(l => l.rel === 'ainntekt-redirect')?.href;

  const { addErrorMessage } = useRestApiErrorDispatcher();

  const match = useMatch('/fagsak/:saksnummer/');
  const shouldRedirectToBehandlinger = !!match;

  const getBehandlingLocation = (uuid: string) =>
    getLocationWithDefaultProsessStegAndFakta({
      ...location,
      pathname: pathToBehandling(fagsak.saksnummer, uuid),
    });

  return (
    <div className={styles['panelPadding']}>
      <VStack gap="space-16">
        {fagsak.brukerManglerAdresse && <UkjentAdresseMeldingIndex />}
        {shouldRedirectToBehandlinger && (
          <Navigate to={findPathToBehandling(fagsak.saksnummer, location, fagsakData.getAlleBehandlinger())} />
        )}
        {!shouldRedirectToBehandlinger && (
          <HStack justify="space-between" align="start" wrap={false}>
            <div>
              <FagsakProfilSakIndex
                saksnummer={fagsak.saksnummer}
                fagsakYtelseType={fagsakYtelseTypeMedNavn}
                fagsakStatus={fagsakStatusMedNavn}
                dekningsgrad={fagsak.dekningsgrad}
                fagsakMarkeringTekster={finnFagsakMarkeringTekst(fagsak)}
                visSideMeny={visSideMeny}
                toggleSideMeny={toggleSideMeny}
              />
            </div>
            <ErrorBoundary
              errorMessageCallback={addErrorMessage}
              errorMessage={intl.formatMessage({ id: 'ErrorBoundary.Error' }, { name: 'Meny' })}
            >
              <VStack gap="space-12" align="end" className="min-w-0">
                <BehandlingMenuIndex
                  fagsakData={fagsakData}
                  behandlingUuid={behandlingUuid}
                  setBehandling={setBehandling}
                  hentOgSettBehandling={hentOgSettBehandling}
                  behandling={behandling}
                />
                <div className="-ml-16 self-stretch">
                  <ReservasjonsstatusPanel
                    saksnummer={fagsak.saksnummer}
                    behandlingUuid={behandlingUuid}
                    kanVeilede={innloggetBruker.kanVeilede}
                  />
                </div>
              </VStack>
            </ErrorBoundary>
          </HStack>
        )}

        <VStack
          gap="space-16"
          className={
            visUtvidetBehandlingDetaljer
              ? styles['skjulUtvidetBehandlingDetaljer']
              : styles['visUtvidetBehandlingDetaljer']
          }
        >
          {!shouldRedirectToBehandlinger && (
            <div>
              <ErrorBoundary
                errorMessageCallback={addErrorMessage}
                errorMessage={intl.formatMessage({ id: 'ErrorBoundary.Error' }, { name: 'Behandlingsvelger' })}
              >
                <BehandlingVelgerSakIndex
                  ref={behandlingsvelgerRef}
                  behandlinger={fagsakData.getAlleBehandlinger()}
                  behandlingUuid={behandlingUuid}
                  skalViseAlleBehandlinger={showAll}
                  onOpenChange={setShowAll}
                  velgBehandling={uuid => navigate(getBehandlingLocation(uuid))}
                  behandlingHref={uuid => createPath(getBehandlingLocation(uuid))}
                  alleKodeverk={notEmpty(alleFpSakKodeverk)}
                  alleKodeverkTilbakekreving={alleKodeverkFpTilbake}
                />
              </ErrorBoundary>
            </div>
          )}

          <ErrorBoundary
            errorMessageCallback={addErrorMessage}
            errorMessage={intl.formatMessage({ id: 'ErrorBoundary.Error' }, { name: 'Risikoklassifisering' })}
          >
            <RisikoklassifiseringIndex fagsakData={fagsakData} behandling={behandling} setBehandling={setBehandling} />
          </ErrorBoundary>
          <EksterneRessurser fagsak={fagsak} ainntektHref={ainntektHref} arbeidstakerHref={arbeidstakerHref} />
        </VStack>
      </VStack>
    </div>
  );
};
