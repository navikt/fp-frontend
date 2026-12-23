import { HttpResponse } from 'msw';

import { getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../../../.storybook/preview';
import { mockHttp } from '../../../../../testdata/mockHttp';
import { OppgaveHandlingerMenu } from './OppgaveHandlingerMenu';

import messages from '../../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);
const saksbehandlereForSaksliste = [
  {
    navn: 'Espen Utvikler',
    brukerIdent: 'P123456',
    ansattAvdeling: 'Avdeling A',
  },
  {
    navn: 'Kari Konsulent',
    brukerIdent: 'S12345',
    ansattAvdeling: 'Avdeling B',
  },
];
const meta = preview.meta({
  title: 'behandlingskoer/OppgaveHandlingerMenu',
  component: OppgaveHandlingerMenu,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.post('OPPHEV_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: false })),
      mockHttp.post('FLYTT_RESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.get('HENT_AKTUELLE_SAKSBEHANDLERE', () => HttpResponse.json(saksbehandlereForSaksliste)),
    );
  },

  args: {
    brukernavn: 'P123456',
    oppgave: {
      id: 1,
      reservasjonStatus: {
        erReservert: false,
        flyttetReservasjon: {
          tidspunkt: '2019-02-02',
          flyttetAvIdent: '23423',
          navn: 'Espen Utvikler',
          begrunnelse: 'Flyttet',
        },
        reservertTilTidspunkt: '2021-08-02T00:54:25.455',
      },
      saksnummer: '1234',
      personnummer: '1212',
      navn: 'Espen Utvikler',
      system: 'FPSAK',
      behandlingstype: 'BT-002',
      opprettetTidspunkt: '2019-01-01',
      behandlingsfrist: '2019-01-01',
      fagsakYtelseType: 'FP',
      erTilSaksbehandling: true,
      behandlingId: '1',
      andreKriterier: [],
    },
  },
});
export const Default = meta.story({
  args: {},
});
