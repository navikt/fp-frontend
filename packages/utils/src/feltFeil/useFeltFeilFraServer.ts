import { useEffect } from 'react';

import { usePanelDataContext } from '../context/PanelDataContext';

export type FeltFeil = {
  navn: string;
  melding: string;
  kode?: string;
};

type SetError<N extends string> = (
  name: N,
  error: { type: string; message: string },
  options?: { shouldFocus: boolean },
) => void;

const INGEN_FELTFEIL: FeltFeil[] = [];

/**
 * `feltnavnFraServer` mapper `FeltFeilDto.navn` (sti i aksjonspunkt-DTO-en) til feltnavn i skjemaet, og må være
 * definert utenfor komponenten slik at effekten ikke kjøres på nytt ved hver rendring.
 *
 * Returnerer feil som ikke kunne knyttes til et felt, slik at panelet kan vise dem samlet.
 */
export const useFeltFeilFraServer = <N extends string>(
  setError: SetError<N>,
  feltnavnFraServer: Partial<Record<string, N>>,
): FeltFeil[] => {
  const { feltFeil = INGEN_FELTFEIL } = usePanelDataContext();

  useEffect(() => {
    const feilMedFelt = feltFeil.flatMap(f => {
      const felt = feltnavnFraServer[f.navn];
      return felt ? [{ felt, melding: f.melding }] : [];
    });
    feilMedFelt.forEach(({ felt, melding }, index) => {
      setError(felt, { type: 'server', message: melding }, { shouldFocus: index === 0 });
    });
  }, [feltFeil, setError, feltnavnFraServer]);

  return feltFeil.filter(f => !feltnavnFraServer[f.navn]);
};

export const hentFeltFeil = (error: unknown): FeltFeil[] => {
  if (error instanceof Error && 'data' in error && erFeilDtoMedFeltFeil(error.data)) {
    return error.data.feltFeil;
  }
  return [];
};

const erFeilDtoMedFeltFeil = (data: unknown): data is { feltFeil: FeltFeil[] } =>
  typeof data === 'object' && data !== null && 'feltFeil' in data && Array.isArray(data.feltFeil);
