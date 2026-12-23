import { useState } from 'react';

export const usePeriodevalg = (antallPerioder: number, finnStartindeks?: () => number | undefined) => {
  const [valgtPeriodeIndex, settValgtPeriodeIndex] = useState<number | undefined>(finnStartindeks);

  const velgPeriode = (indeks: number | undefined) => settValgtPeriodeIndex(indeks);
  const lukkPeriode = () => velgPeriode(undefined);

  const flyttPeriode = (retning: -1 | 1) => {
    settValgtPeriodeIndex(indeks => {
      if (indeks === undefined) {
        return undefined;
      }

      const nyIndeks = indeks + retning;
      return nyIndeks >= 0 && nyIndeks < antallPerioder ? nyIndeks : indeks;
    });
  };

  return {
    valgtPeriodeIndex,
    velgPeriode,
    velgForrigePeriode: () => flyttPeriode(-1),
    velgNestePeriode: () => flyttPeriode(1),
    lukkPeriode,
  };
};
