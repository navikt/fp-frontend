import { AksjonspunktKode } from '@navikt/fp-kodeverk';

import type { AksjonspunktFraBackend } from '../AksjonspunktFraBackend';

export type OverstyringRefusjonAp = AksjonspunktFraBackend<typeof AksjonspunktKode.OVERSTYRING_AV_REFUSJON>;
