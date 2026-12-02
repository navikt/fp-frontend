import type { ComponentProps } from 'react';

import { VilkarresultatMedOverstyringProsessIndex } from '@navikt/fp-prosess-vilkar-overstyring';
import type { Medlemskap, VilkårType } from '@navikt/fp-types';
import { usePanelOverstyring } from '@navikt/fp-utils';

import { skalViseProsessPanel } from './skalViseProsessPanel';
import { useStandardProsessPanelProps } from './useStandardProsessPanelProps';

interface Props {
  vilkårKoder: VilkårType[];
  medlemskap?: Medlemskap;
  panelTekstKode: ComponentProps<typeof VilkarresultatMedOverstyringProsessIndex>['panelTekstKode'];
  harAktivitetSomKanGiOpptjening?: boolean;
}

export const OverstyringPanelDef = ({
  vilkårKoder,
  panelTekstKode,
  medlemskap,
  harAktivitetSomKanGiOpptjening,
}: Props) => {
  const { overstyringApKode } = usePanelOverstyring();

  const { status, aksjonspunkterForPanel, vilkårForPanel } = useStandardProsessPanelProps(
    [overstyringApKode],
    vilkårKoder,
  );

  const skalVises = skalViseProsessPanel(aksjonspunkterForPanel, vilkårKoder, vilkårForPanel);

  if (!skalVises) {
    return null;
  }

  return (
    <VilkarresultatMedOverstyringProsessIndex
      medlemskapManuellBehandlingResultat={medlemskap?.manuellBehandlingResultat ?? undefined}
      vilkår={vilkårForPanel[0]}
      panelTekstKode={panelTekstKode}
      status={status}
      harAktivitetSomKanGiOpptjening={harAktivitetSomKanGiOpptjening}
    />
  );
};
