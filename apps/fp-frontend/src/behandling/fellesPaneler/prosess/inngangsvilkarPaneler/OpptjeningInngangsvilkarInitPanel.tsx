import { useIntl } from 'react-intl';

import { useQuery } from '@tanstack/react-query';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { OpptjeningVilkarProsessIndex } from '@navikt/fp-prosess-vilkar-opptjening';
import type { Opptjening, VilkårType } from '@navikt/fp-types';

import { getBehandlingApi } from '../../../../data/behandlingApi';
import {
  InngangsvilkarDefaultInitPanel,
  InngangsvilkarOverstyringDefaultInitPanel,
} from '../../../felles/prosess/InngangsvilkarDefaultInitPanel';
import { OverstyringPanelDef } from '../../../felles/prosess/OverstyringPanelDef';
import { useStandardProsessPanelProps } from '../../../felles/prosess/useStandardProsessPanelProps';

const AKSJONSPUNKT_KODER = [AksjonspunktKode.VURDER_OPPTJENINGSVILKÅRET];

const VILKAR_KODER = ['FP_VK_21', 'FP_VK_23'] satisfies VilkårType[];

export const OpptjeningInngangsvilkarInitPanel = () => {
  const intl = useIntl();

  const standardPanelProps = useStandardProsessPanelProps(AKSJONSPUNKT_KODER, VILKAR_KODER);
  const harIngenAksjonspunkt = standardPanelProps.aksjonspunkterForPanel.length === 0;

  const api = getBehandlingApi(standardPanelProps.behandling);

  const {
    data: opptjening,
    isSuccess: erOpptjeningHentet,
    isError: kunneIkkeHenteOpptjening,
    isFetching: henterOpptjening,
  } = useQuery(
    api.opptjeningOptions(
      standardPanelProps.behandling,
      !harIngenAksjonspunkt || standardPanelProps.vilkårForPanel.length > 0,
    ),
  );

  return harIngenAksjonspunkt ? (
    <InngangsvilkarOverstyringDefaultInitPanel
      standardPanelProps={standardPanelProps}
      vilkårKoder={VILKAR_KODER}
      inngangsvilkårPanelKode="OPPTJENINGSVILKARET"
      hentInngangsvilkårPanelTekst={intl.formatMessage({ id: 'OpptjeningVilkarView.VurderOmSøkerHarRett' })}
      overstyringApKode={AksjonspunktKode.OVERSTYRING_AV_OPPTJENINGSVILKÅRET}
    >
      <>
        {!henterOpptjening && (
          <OverstyringPanelDef
            vilkårKoder={VILKAR_KODER}
            panelTekstKode="Inngangsvilkar.Opptjeningsvilkaret"
            harAktivitetSomKanGiOpptjening={finnHarAktivitetSomKanGiOpptjening(
              erOpptjeningHentet,
              kunneIkkeHenteOpptjening,
              opptjening,
            )}
          />
        )}
      </>
    </InngangsvilkarOverstyringDefaultInitPanel>
  ) : (
    <InngangsvilkarDefaultInitPanel
      standardPanelProps={standardPanelProps}
      vilkårKoder={VILKAR_KODER}
      inngangsvilkårPanelKode="OPPTJENINGSVILKARET"
      hentInngangsvilkårPanelTekst={intl.formatMessage({ id: 'OpptjeningVilkarView.VurderOmSøkerHarRett' })}
    >
      <>
        {opptjening && (
          <OpptjeningVilkarProsessIndex
            fastsattOpptjening={opptjening.fastsattOpptjening}
            harAktivitetSomKanGiOpptjening={opptjening.harAktivitetSomKanGiOpptjening}
            status={standardPanelProps.status}
          />
        )}
      </>
    </InngangsvilkarDefaultInitPanel>
  );
};

const finnHarAktivitetSomKanGiOpptjening = (
  erHentet: boolean,
  harFeilet: boolean,
  opptjening: Opptjening | undefined,
): boolean | undefined => {
  if (harFeilet) {
    return false;
  }
  if (!erHentet) {
    return undefined;
  }
  return opptjening ? opptjening.harAktivitetSomKanGiOpptjening : false;
};
