import type { ReactNode } from 'react';

import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { HTTPError, type NormalizedOptions } from 'ky';

import type { LosAsyncPollingStatus, OppgaveDto } from '@navikt/fp-types';

import { doGetRequest, getOppgaverTilBehandling } from '../../../data/fplosSaksbehandlerApi';
import { useOppgavePolling } from './useOppgavePolling';

vi.mock('../../../data/fplosSaksbehandlerApi', () => ({
  getOppgaverTilBehandling: vi.fn(),
  doGetRequest: vi.fn(),
}));

const lagWrapper =
  (queryClient: QueryClient = new QueryClient()) =>
  ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;

describe('useOppgavePolling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(getOppgaverTilBehandling).mockResolvedValue(
      new Response(null, { status: 202, headers: { location: 'https://www.test.com/api/result' } }) as Awaited<
        ReturnType<typeof getOppgaverTilBehandling>
      >,
    );
    vi.mocked(doGetRequest).mockResolvedValue([]);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.resetAllMocks();
  });

  it('skal vente før neste runde når backend svarer med tom liste', async () => {
    renderHook(() => useOppgavePolling(1), { wrapper: lagWrapper() });

    await vi.advanceTimersByTimeAsync(4999);
    expect(getOppgaverTilBehandling).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);
    expect(getOppgaverTilBehandling).toHaveBeenCalledTimes(2);
  });

  it('skal stoppe ventetimeren når hooken avmonteres', async () => {
    const { unmount } = renderHook(() => useOppgavePolling(1), { wrapper: lagWrapper() });

    await vi.advanceTimersByTimeAsync(0);
    expect(getOppgaverTilBehandling).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    await vi.advanceTimersByTimeAsync(5000);
    expect(getOppgaverTilBehandling).toHaveBeenCalledTimes(1);
  });

  it('skal starte neste runde med en gang når backend svarer med oppgaver', async () => {
    vi.mocked(doGetRequest)
      .mockResolvedValueOnce([{ id: 1 } as OppgaveDto])
      .mockResolvedValue({ status: 'PENDING', pollIntervalMillis: 100_000_000 } satisfies LosAsyncPollingStatus);

    renderHook(() => useOppgavePolling(1), { wrapper: lagWrapper() });

    await vi.advanceTimersByTimeAsync(0);
    expect(getOppgaverTilBehandling).toHaveBeenCalledTimes(2);
    expect(getOppgaverTilBehandling).toHaveBeenLastCalledWith(1, '1');
  });

  it('skal sende 401-feil ved polling til MutationCache.onError uten ufanget promise-avvisning', async () => {
    const onError = vi.fn();
    const queryClient = new QueryClient({
      mutationCache: new MutationCache({ onError }),
    });
    const httpFeil = new HTTPError(
      new Response(null, { status: 401 }),
      new Request('https://www.test.com/api/result'),
      {} as NormalizedOptions,
    );

    vi.mocked(doGetRequest)
      .mockResolvedValueOnce({ status: 'PENDING', pollIntervalMillis: 1000 } satisfies LosAsyncPollingStatus)
      .mockRejectedValueOnce(httpFeil);

    renderHook(() => useOppgavePolling(1), { wrapper: lagWrapper(queryClient) });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]?.[0]).toBe(httpFeil);
  });
});
