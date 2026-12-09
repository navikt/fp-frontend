import { useQuery } from '@tanstack/react-query';

import { minAktivitetOptions } from '../../data/fplosSaksbehandlerApi';
import { MinAktivitet } from './MinAktivitet';

export const MinAktivitetIndex = () => {
  const { data, isError, isLoading } = useQuery(minAktivitetOptions());

  if (isLoading || isError || !data) {
    return null;
  }

  const erBeslutter = data.besluttet > 0 || data.returnertSomBeslutter > 0;

  return (
    <MinAktivitet
      tall={{
        ferdigbehandletUtenTotrinn: data.ferdigbehandletUtenTotrinn,
        ferdigbehandletMedTotrinn: data.ferdigbehandletMedTotrinn,
        påVent: data.påVent,
        venterPåBeslutter: data.venterPåBeslutter,
        returnertFraBeslutter: data.returnertFraBeslutter,
        besluttet: erBeslutter ? data.besluttet : undefined,
        returnertSomBeslutter: erBeslutter ? data.returnertSomBeslutter : undefined,
      }}
    />
  );
};
