import { type ComponentProps } from 'react';

import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import { type LosAsyncPollingStatus, type OppgaveDto } from '@navikt/fp-types';

import preview from '../../../../.storybook/preview';
import { mockHttp } from '../../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../../data/fplosSaksbehandlerApi';
import { LedigOppgaveTabell } from './LedigOppgaveTabell';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const OPPGAVER_TIL_BEHANDLING = [
  {
    id: 1,
    reservasjonStatus: {
      erReservert: false,
      flyttetReservasjon: {
        tidspunkt: '2019-02-02',
        flyttetAvIdent: '23423',
        navn: 'Espen Utvikler',
        begrunnelse: 'Flyttet fordi...',
      },
    },
    saksnummer: '345325',
    personnummer: '1212',
    navn: 'Espen Utvikler',
    system: 'FPSAK',
    behandlingstype: 'BT-002',
    opprettetTidspunkt: '2019-01-01',
    behandlingsfrist: '2019-01-01',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '1',
    andreKriterier: ['REVURDERING_INNTEKTSMELDING'],
  },
] satisfies OppgaveDto[];

const meta = preview.type<{ args: ComponentProps<typeof LedigOppgaveTabell> }>().meta({
  title: 'behandlingskoer/LedigOppgaveTabell',
  component: LedigOppgaveTabell,
  decorators: [withIntl, withQueryClient],
  args: {
    valgtSakslisteId: 1,
    reserverOppgave: action('button-click'),
  },
  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    return alleKodeverk ? <LedigOppgaveTabell {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.get('OPPGAVER_TIL_BEHANDLING', t => {
        const doPolling = t.request.url.includes('oppgaveIder');
        return doPolling
          ? new HttpResponse(null, { status: 202, headers: { location: 'https://www.test.com/api/status' } })
          : new HttpResponse(null, { status: 202, headers: { location: 'https://www.test.com/api/result' } });
      }),
      http.get('https://www.test.com/api/status', () =>
        HttpResponse.json<LosAsyncPollingStatus>({
          status: 'PENDING',
          pollIntervalMillis: 100_000_000,
          message: 'Venter på prosesstask [behandlingskontroll.fortsettBehandling][id: 1000020]',
        }),
      ),
      http.get('https://www.test.com/api/result', () => HttpResponse.json(OPPGAVER_TIL_BEHANDLING)),
    );
  },

  args: {
    antallOppgaver: 4,
  },
});

export const TomOppgaveTabell = meta.story({
  beforeEach({ msw }) {
    let erFørsteKall = true;
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.get('RESERVERTE_OPPGAVER', () => HttpResponse.json([])),
      // Tom kø gir ingen oppgaveIder. Svarar alle kall med resultat, pollar hooken i ei tett løkke.
      mockHttp.get('OPPGAVER_TIL_BEHANDLING', () => {
        const location = erFørsteKall ? 'https://www.test.com/api/result' : 'https://www.test.com/api/status';
        erFørsteKall = false;
        return new HttpResponse(null, { status: 202, headers: { location } });
      }),
      http.get('https://www.test.com/api/status', () =>
        HttpResponse.json<LosAsyncPollingStatus>({
          status: 'PENDING',
          pollIntervalMillis: 100_000_000,
          message: 'Venter på prosesstask [behandlingskontroll.fortsettBehandling][id: 1000020]',
        }),
      ),
      http.get('https://www.test.com/api/result', () => HttpResponse.json([])),
    );
  },
});
