import { useQuery } from '@tanstack/react-query';

import { egenproduksjonOptions } from '../../data/fplosSaksbehandlerApi';
import { Egenproduksjon } from './Egenproduksjon';

export const EgenproduksjonIndex = () => {
  const { data, isError, isLoading } = useQuery(egenproduksjonOptions());

  if (isLoading || isError || !data) {
    return null;
  }

  const erBeslutter = data.besluttet > 0 || data.returnert > 0;

  return (
    <Egenproduksjon
      tall={{
        ferdigbehandletUtenTotrinn: data.ferdigbehandletUtenTotrinn,
        ferdigbehandletMedTotrinn: data.ferdigbehandletMedTotrinn,
        påVent: data.påVent,
        venterPåBeslutter: data.venterPåBeslutter,
        besluttet: erBeslutter ? data.besluttet : undefined,
        returnert: erBeslutter ? data.returnert : undefined,
      }}
    />
  );
};
