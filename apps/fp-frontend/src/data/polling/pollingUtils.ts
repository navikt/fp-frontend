import { HTTPError, type KyResponse } from 'ky';

import { ErrorType, useRestApiErrorDispatcher } from '@navikt/fp-app-felles';
import type { AsyncPollingStatus, Behandling } from '@navikt/fp-types';

import { doGetRequest } from '../fagsakApi';

type PollingPendingFn = (isPending: boolean) => void;

const HTTP_ACCEPTED = 202;
const MAX_POLLING_ATTEMPTS = 200;
const MAX_POLLING_INTERVAL = 1000 * 60 * 5;

export class PollingTimeoutError extends Error {
  location: string;

  constructor(location: string) {
    super('MAX_POLLING');
    this.location = location;
  }
}

export const doPolling = async <T>(response: KyResponse<T>, setPollingPending: PollingPendingFn) => {
  setPollingPending(true);

  try {
    if (response.status !== HTTP_ACCEPTED) {
      throw new Error(`Responderte ikke med 202 - Accepted: ${response.url}`);
    }

    const location = response.headers.get('location');
    if (location === null) {
      throw new Error(`Location i response er ikke angitt for URL: ${response.url}`);
    }

    return await pollOgHentData(location);
  } catch (error) {
    if (error instanceof HTTPError) {
      const data = error.data as AsyncPollingStatus | undefined;
      if (data && isPollingDelayedOrHalted(data) && data.location) {
        //Ikke vent på at behandling blir oppdatert, men hent gammel versjon (som da er read only)
        return await doGetRequest<Behandling>(tilRelativUrl(data.location));
      }
    }
    throw error;
  } finally {
    setPollingPending(false);
  }
};

const pollOgHentData = async (location: string, pollingCounter = 0) => {
  const response = await doGetRequest<AsyncPollingStatus | Behandling>(location);

  if (isPollingResponse(response)) {
    if (pollingCounter === MAX_POLLING_ATTEMPTS) {
      throw new PollingTimeoutError(location);
    }
    const { pollIntervalMillis } = response;
    const interval = calculatePollingInterval(pollIntervalMillis, pollingCounter);

    await wait(interval);

    return await pollOgHentData(location, pollingCounter + 1);
  }

  return response;
};

export const useTaskStatusChecker = (setBehandling: (behandling: Behandling) => void) => {
  const { addErrorMessage } = useRestApiErrorDispatcher();

  const onBehandlingSuccess = (behandling: Behandling) => {
    if (behandling.taskStatus?.status === 'HALTED') {
      const { message, status } = behandling.taskStatus;
      addErrorMessage({
        type: ErrorType.POLLING_HALTED_OR_DELAYED,
        message,
        status,
      });
    }
    if (behandling.taskStatus?.status === 'DELAYED') {
      const { message, status, eta } = behandling.taskStatus;
      addErrorMessage({
        type: ErrorType.POLLING_HALTED_OR_DELAYED,
        message,
        status,
        eta: eta ?? '',
      });
    }

    setBehandling(behandling);
  };

  return { onBehandlingSuccess };
};

const calculatePollingInterval = (pollIntervalMillis: number | undefined, pollingCounter: number): number => {
  if (!pollIntervalMillis) {
    return MAX_POLLING_INTERVAL;
  }
  return pollingCounter < 30 ? pollIntervalMillis : pollIntervalMillis + (pollingCounter - 30) * pollIntervalMillis;
};

const isPollingResponse = (response: AsyncPollingStatus | Behandling): response is AsyncPollingStatus => {
  return ['PENDING', 'COMPLETE', 'DELAYED', 'CANCELLED', 'HALTED'].includes(response.status);
};

// fpsak kan returnere absolutt location med intern vertsadresse (f.eks. http://fpsak:8080 lokalt), som nettleseren ikke når.
// Absolutte adresser kortes ned til sti + query, slik at kallet går til samme opphav som frontenden.
// Relative adresser (som i prod) brukes uendret.
const tilRelativUrl = (location: string): string => {
  if (!URL.canParse(location)) {
    return location;
  }
  const url = new URL(location);
  return `${url.pathname}${url.search}`;
};

const isPollingDelayedOrHalted = (pollingResponse: AsyncPollingStatus): boolean => {
  return pollingResponse.status === 'DELAYED' || pollingResponse.status === 'HALTED';
};

const wait = (ms: number) =>
  new Promise(resolve => {
    setTimeout(resolve, ms);
  });
