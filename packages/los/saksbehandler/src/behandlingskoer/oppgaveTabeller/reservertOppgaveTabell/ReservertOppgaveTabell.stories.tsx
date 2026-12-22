import { type ComponentProps } from 'react';

import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import { type OppgaveDto } from '@navikt/fp-types';

import preview from '../../../../.storybook/preview';
import { mockHttp } from '../../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../../data/fplosSaksbehandlerApi';
import { ReservertOppgaveTabell } from './ReservertOppgaveTabell';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const RESERVERTE_OPPGAVER = [
  {
    id: 2,
    reservasjonStatus: {
      erReservert: true,
      reservertTilTidspunkt: '2019-01-01T00:54:25.455',
      flyttetReservasjon: {
        tidspunkt: '2019-02-02',
        flyttetAvIdent: '23423',
        navn: 'Espen Utvikler',
        begrunnelse: 'Dette er en begrunnelse',
      },
    },
    saksnummer: '1234',
    personnummer: '233',
    navn: 'Helge Utvikler',
    system: 'FPSAK',
    behandlingstype: 'BT-003',
    opprettetTidspunkt: '2019-01-01',
    behandlingsfrist: '2019-01-01',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '2',
    andreKriterier: [],
  },
  {
    id: 3,
    reservasjonStatus: {
      erReservert: true,
      reservertTilTidspunkt: '2023-01-01T00:54:25.455',
    },
    saksnummer: '964545',
    personnummer: '233',
    navn: 'Bjarne Bjærke',
    system: 'FPSAK',
    behandlingstype: 'BT-003',
    opprettetTidspunkt: '2023-01-01',
    behandlingsfrist: '2023-01-01',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '2',
    andreKriterier: [],
  },
  {
    id: 4,
    reservasjonStatus: {
      erReservert: true,
      reservertTilTidspunkt: '2024-01-01T00:54:25.455',
    },
    saksnummer: '3454626',
    personnummer: '233',
    navn: 'Borgil Bø',
    system: 'FPSAK',
    behandlingstype: 'BT-004',
    opprettetTidspunkt: '2024-01-01',
    behandlingsfrist: '2024-01-01',
    fagsakYtelseType: 'FP',
    erTilSaksbehandling: true,
    behandlingId: '2',
    andreKriterier: ['REVURDERING_INNTEKTSMELDING'],
  },
] satisfies OppgaveDto[];

const meta = preview.type<{ args: ComponentProps<typeof ReservertOppgaveTabell> }>().meta({
  title: 'behandlingskoer/ReservertOppgaveTabell',
  component: ReservertOppgaveTabell,
  decorators: [withIntl, withQueryClient],
  args: {
    reserverOppgave: action('reserverOppgave'),
    brukernavn: 'T232332',
  },
  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    return alleKodeverk ? <ReservertOppgaveTabell {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.get('RESERVERTE_OPPGAVER', () => HttpResponse.json(RESERVERTE_OPPGAVER)),
    );
  },
});

export const TomOppgaveTabell = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.get('RESERVERTE_OPPGAVER', () => HttpResponse.json([])),
    );
  },
});

const oppdatertId = (oppgaver: OppgaveDto[], idnumber: number): OppgaveDto[] => {
  return oppgaver.map(o => ({
    ...o,
    id: o.id + idnumber,
  }));
};

export const VisPagineringNårMerEnn15Oppgaver = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.get('RESERVERTE_OPPGAVER', () =>
        HttpResponse.json([
          ...RESERVERTE_OPPGAVER,
          ...oppdatertId(RESERVERTE_OPPGAVER, 10),
          ...oppdatertId(RESERVERTE_OPPGAVER, 20),
          ...oppdatertId(RESERVERTE_OPPGAVER, 30),
          ...oppdatertId(RESERVERTE_OPPGAVER, 40),
          ...oppdatertId(RESERVERTE_OPPGAVER, 50),
          ...oppdatertId(RESERVERTE_OPPGAVER, 60),
          ...oppdatertId(RESERVERTE_OPPGAVER, 70),
        ]),
      ),
    );
  },
});
