import type {
  AvklarBeregningsaktiviteterAP,
  BeregningFaktaAP,
  BeregningOverstyringAP,
  OverstyrBeregningsaktiviteterAP,
} from '@navikt/ft-fakta-beregning';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';

import type { AksjonspunktTilBekreftelse } from '../AksjonspunktTilBekreftelse';

export type BeregningAp =
  | (AvklarBeregningsaktiviteterAP['grunnlag'][number] &
      AksjonspunktTilBekreftelse<typeof AksjonspunktKode.AVKLAR_AKTIVITETER>)
  | (OverstyrBeregningsaktiviteterAP['grunnlag'][number] &
      AksjonspunktTilBekreftelse<typeof AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSAKTIVITETER>)
  | (BeregningFaktaAP['grunnlag'][number] &
      AksjonspunktTilBekreftelse<typeof AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN>)
  | (BeregningOverstyringAP['grunnlag'][number] &
      AksjonspunktTilBekreftelse<typeof AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSGRUNNLAG>);
