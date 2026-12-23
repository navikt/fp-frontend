import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import type {
  AndreKriterierType,
  AvdelingReservasjonDto,
  LosBehandlingType,
  LosFagsakYtelseType,
} from '@navikt/fp-types';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
import { losKodeverkOptions } from '../data/fplosAvdelingslederApi';
import { ReservasjonerTabell } from './ReservasjonerTabell';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/reservasjoner/ReservasjonerTabell',
  component: ReservasjonerTabell,
  decorators: [withIntl, withQueryClient],

  args: {
    valgtAvdelingEnhet: '1',
  },
  render: function Render(args) {
    const { data: kodeverkLos } = useQuery(losKodeverkOptions());
    return kodeverkLos ? <ReservasjonerTabell {...args} /> : <LoadingPanel />;
  },
});

export const ViseAtIngenReservasjonerBleFunnet = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('RESERVASJONER_FOR_AVDELING', () => HttpResponse.json([])),
      mockHttp.post('AVDELINGSLEDER_OPPHEVER_RESERVASJON', () => new HttpResponse(null, { status: 200 })),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.post('FLYTT_RESERVASJON', () => HttpResponse.json({ erReservert: true })),
    );
  },
});

const generateReservasjoner = () => {
  const saksbehandlere = [
    { brukerIdent: 'espen-001', navn: 'Espen Utvikler' },
    { brukerIdent: 'espen-002', navn: 'Espen Tester' },
    { brukerIdent: 'eirik-001', navn: 'Eirik Utvikler' },
    { brukerIdent: 'jens-otto-001', navn: 'Jens-Otto Techer' },
    { brukerIdent: 'tor-001', navn: 'Tor På Spore' },
    { brukerIdent: 'siri-001', navn: 'Siri Utvikler' },
    { brukerIdent: 'steffen-001', navn: 'Steffen Heffen' },
  ];

  const behandlingTyper = ['BT-002', 'BT-003', 'BT-004', 'BT-006', 'BT-007'] satisfies LosBehandlingType[];
  const ytelseTyper = ['ES', 'FP', 'SVP'] satisfies LosFagsakYtelseType[];
  const kriterier = [
    'BARE_FAR_RETT',
    'MOR_UKJENT_UTLAND',
    'UTBETALING_TIL_BRUKER',
    'NÆRING',
    'DØD',
    'NYTT_VEDTAK',
    'UTLANDSSAK',
    'TIL_BESLUTTER',
    'SAMMENSATT_KONTROLL',
    'EØS_SAK',
    'KODE7_SAK',
    'RETURNERT_FRA_BESLUTTER',
    'HASTER',
  ] satisfies AndreKriterierType[];

  const reservasjoner: AvdelingReservasjonDto[] = [];
  let oppgaveId = 1;

  for (let i = 0; i < 40; i++) {
    const saksbehandler = saksbehandlere[i % saksbehandlere.length]!;
    const behandlingType = behandlingTyper[i % behandlingTyper.length]!;
    const ytelseType = ytelseTyper[i % ytelseTyper.length]!;
    const andreKriterierCount = i % 2 === 0 ? 3 : 2;
    const andreKriterier = Array.from(
      { length: andreKriterierCount },
      (_, j) => kriterier[(i + j) % kriterier.length]!,
    );

    const reservertTilTidspunkt = dayjs()
      .add(i + 1, 'day')
      .format(ISO_DATE_FORMAT);

    reservasjoner.push({
      reservertAvIdent: saksbehandler.brukerIdent,
      reservertAvNavn: saksbehandler.navn,
      reservertTilTidspunkt,
      oppgaveId: oppgaveId++,
      oppgaveSaksNr: String(100_000 + i),
      behandlingType: behandlingType,
      ytelseType: ytelseType,
      andreKriterier: andreKriterier,
    });
  }

  return reservasjoner;
};

export const VisTabellMedReservasjoner = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('RESERVASJONER_FOR_AVDELING', () => HttpResponse.json(generateReservasjoner())),
      mockHttp.post('AVDELINGSLEDER_OPPHEVER_RESERVASJON', () => new HttpResponse(null, { status: 200 })),
      mockHttp.post('ENDRE_OPPGAVERESERVASJON', () => HttpResponse.json({ erReservert: true })),
      mockHttp.post('FLYTT_RESERVASJON', () => HttpResponse.json({ erReservert: true })),
    );
  },
});
