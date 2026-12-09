import type { FaktaRefusjonIndexProps } from '@navikt/ft-fakta-refusjon';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import type { OverstyringRefusjonAp } from '@navikt/fp-types-avklar-aksjonspunkter';
import { notEmpty } from '@navikt/fp-utils';

export const tilRefusjonOverstyringAksjonspunkt = (
  aksjonspunktData: Parameters<FaktaRefusjonIndexProps['submitCallback']>[0],
): OverstyringRefusjonAp => ({
  kode: AksjonspunktKode.OVERSTYRING_AV_REFUSJON,
  begrunnelse: aksjonspunktData.begrunnelse,
  overstyrteAndeler: aksjonspunktData.overstyrteAndeler.map(andel => ({
    ...andel,
    refusjonsperioder: andel.refusjonsperioder.map(periode => ({
      ...periode,
      refusjonUtfall: notEmpty(periode.refusjonUtfall, 'Mangler refusjonsutfall ved overstyring av refusjon.'),
    })),
  })),
});
