import { useCallback, useMemo, useState } from 'react';

import type { Behandling } from '@navikt/fp-types';
import { type FeltFeil, hentFeltFeil } from '@navikt/fp-utils';

const INGEN_FELTFEIL: FeltFeil[] = [];

type Valideringsfeil = {
  behandlingUuid: string;
  behandlingVersjon: number;
  feltFeil: FeltFeil[];
};

// Feilene gjelder bare behandlingsversjonen de ble gitt for. Når versjonen endres (vellykket lagring eller ny
// behandling), forsvinner de av seg selv.
export const useFeltFeilFraLagring = <A, R>(
  behandling: Behandling,
  lagreAksjonspunkter: (args: A) => Promise<R>,
) => {
  const [valideringsfeil, setValideringsfeil] = useState<Valideringsfeil>();

  const feltFeil =
    valideringsfeil?.behandlingUuid === behandling.uuid && valideringsfeil.behandlingVersjon === behandling.versjon
      ? valideringsfeil.feltFeil
      : INGEN_FELTFEIL;

  const lagreOgHuskFeltFeil = useCallback(
    async (args: A): Promise<R> => {
      setValideringsfeil(undefined);
      try {
        return await lagreAksjonspunkter(args);
      } catch (error) {
        setValideringsfeil({
          behandlingUuid: behandling.uuid,
          behandlingVersjon: behandling.versjon,
          feltFeil: hentFeltFeil(error),
        });
        throw error;
      }
    },
    [lagreAksjonspunkter, behandling.uuid, behandling.versjon],
  );

  return { feltFeil, lagreAksjonspunkter: lagreOgHuskFeltFeil };
};

export const useFeltFeilForPanel = (alleFeltFeil: FeltFeil[] | undefined, aksjonspunktKoder: string[]) => {
  const koder = aksjonspunktKoder.join(',');
  return useMemo(() => {
    const koderForPanel = new Set(koder.split(','));
    return (alleFeltFeil ?? INGEN_FELTFEIL).filter(
      f => f.kode !== undefined && koderForPanel.has(f.kode),
    );
  }, [alleFeltFeil, koder]);
};
