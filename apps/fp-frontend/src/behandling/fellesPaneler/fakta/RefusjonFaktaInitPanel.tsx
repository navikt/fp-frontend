import { type ComponentProps } from 'react';
import { useIntl } from 'react-intl';

import { type AksjonspunktRefusjon, FaktaRefusjonIndex, type FaktaRefusjonIndexProps } from '@navikt/ft-fakta-refusjon';
import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { FaktaPanelCode } from '@navikt/fp-konstanter';
import type { ArbeidsgiverOpplysningerPerId } from '@navikt/fp-types';
import type { FaktaAksjonspunkt } from '@navikt/fp-types-avklar-aksjonspunkter';
import { åpneDokument, useMellomlagretFormData } from '@navikt/fp-utils';

import { getBehandlingApi, harLenke } from '../../../data/behandlingApi';
import { useFagsakApi } from '../../../data/fagsakApi';
import { useBehandlingDataContext } from '../../felles/context/BehandlingDataContext';
import { FaktaDefaultInitPanel } from '../../felles/fakta/FaktaDefaultInitPanel';
import { useStandardFaktaPanelProps } from '../../felles/fakta/useStandardFaktaPanelProps';

const AKSJONSPUNKT_KODER = [AksjonspunktKode.OVERSTYRING_AV_REFUSJON];

interface Props {
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
}

export const RefusjonFaktaInitPanel = ({ arbeidsgiverOpplysningerPerId }: Props) => {
  const intl = useIntl();

  const standardPanelProps = useStandardFaktaPanelProps(AKSJONSPUNKT_KODER);

  const { behandling, fagsak, rettigheter } = useBehandlingDataContext();

  const api = getBehandlingApi(behandling);
  const fagsakApi = useFagsakApi();

  const skalPanelVisesIMeny = harLenke(behandling, 'FORDELINGSGRUNNLAG');

  const { data: fordelingsgrunnlag, isFetching: isFGFetching } = useQuery(api.fordelingsgrunnlagOptions(behandling));
  const { data: dokumenter = [], isFetching: isDokFetching } = useQuery({
    ...fagsakApi.hentDokumenter(fagsak.saksnummer, behandling.uuid, behandling.versjon),
    enabled: skalPanelVisesIMeny,
  });

  return (
    <FaktaDefaultInitPanel
      standardPanelProps={standardPanelProps}
      faktaPanelKode={FaktaPanelCode.REFUSJON}
      faktaPanelMenyTekst={intl.formatMessage({ id: 'FaktaInitPanel.Title.Refusjon' })}
      skalPanelVisesIMeny={skalPanelVisesIMeny}
    >
      {isFGFetching || isDokFetching ? (
        <LoadingPanel />
      ) : (
        <Wrapper
          aksjonspunkt={standardPanelProps.aksjonspunkterForPanel.map<AksjonspunktRefusjon>(ap => ({
            kode: 'OVERSTYR_REFUSJONSKRAV',
            status: ap.status,
            begrunnelse: ap.begrunnelse,
          }))}
          refusjonsandeler={fordelingsgrunnlag?.refusjonsandeler ?? []}
          dokumenter={dokumenter}
          åpneDokument={(journalpostId, dokumentId) =>
            åpneDokument(
              fagsak.saksnummer,
              journalpostId,
              dokumentId,
              dokumenter.find(d => d.journalpostId === journalpostId && d.dokumentId === dokumentId)?.tittel ??
                intl.formatMessage({ id: 'FaktaInitPanel.Title.Inntektsmelding' }),
            )
          }
          arbeidsgiverOpplysningerPerId={arbeidsgiverOpplysningerPerId}
          readOnly={standardPanelProps.isReadOnly}
          erOverstyrer={rettigheter.kanOverstyreAccess.isEnabled}
          submitCallback={lagModifisertCallback(standardPanelProps.submitCallback)}
        />
      )}
    </FaktaDefaultInitPanel>
  );
};

const Wrapper = (props: Omit<ComponentProps<typeof FaktaRefusjonIndex>, 'formData' | 'setFormData'>) => {
  const { mellomlagretFormData, setMellomlagretFormData } =
    useMellomlagretFormData<ComponentProps<typeof FaktaRefusjonIndex>['formData']>();
  return <FaktaRefusjonIndex {...props} formData={mellomlagretFormData} setFormData={setMellomlagretFormData} />;
};

type RefusjonSubmitType = Parameters<FaktaRefusjonIndexProps['submitCallback']>[0];

// TODO(TFP-7267): Fjern castet når refusjonens overstyrings-DTO er med i fp-saks genererte typer.
const lagModifisertCallback =
  (submitCallback: (aksjonspunkter: FaktaAksjonspunkt | FaktaAksjonspunkt[]) => Promise<void>) =>
  (aksjonspunktData: RefusjonSubmitType): Promise<void> =>
    submitCallback({
      ...aksjonspunktData,
      kode: AksjonspunktKode.OVERSTYRING_AV_REFUSJON,
    } as unknown as FaktaAksjonspunkt);
