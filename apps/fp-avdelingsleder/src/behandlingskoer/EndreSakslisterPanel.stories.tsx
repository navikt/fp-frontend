import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import type { SakslisteDto } from '@navikt/fp-types';

import preview from '../../.storybook/preview';
import { kriterieFilter } from '../../testdata/kriterieFilter';
import { lagNySaksliste } from '../../testdata/lagNySaksliste';
import { mockHttp } from '../../testdata/mockHttp';
import { statistikkOppgaveFilter } from '../../testdata/statistikkOppgaveFilter';
import { losKodeverkOptions } from '../data/fplosAvdelingslederApi';
import { EndreSakslisterPanel } from './EndreSakslisterPanel';

import messages from '../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const lagHandlersMedSakslister = (initialSakslister: SakslisteDto[]) => {
  const SAKSLISTER = initialSakslister;
  return [
    mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
    mockHttp.get('OPPGAVE_AVDELING_ANTALL', () => HttpResponse.json(1)),
    mockHttp.get('OPPGAVE_ANTALL', () => HttpResponse.json(1)),
    mockHttp.get('SAKSLISTER_FOR_AVDELING', () => HttpResponse.json(SAKSLISTER)),
    mockHttp.get('HENT_GRUPPER', () => HttpResponse.json({ saksbehandlerGrupper: [] })),
    mockHttp.get('OPPGAVE_FILTER_STATISTIKK', () => HttpResponse.json(statistikkOppgaveFilter)),
    mockHttp.post('ENDRE_EKSISTERENDE_SAKSLISTE', () => new HttpResponse(null, { status: 204 })),
    mockHttp.post('SLETT_SAKSLISTE', () => new HttpResponse(null, { status: 204 })),
    mockHttp.get('KODEVERK_KRITERIE_FILTER', () => HttpResponse.json(kriterieFilter)),
    mockHttp.post('OPPRETT_NY_SAKSLISTE', () => {
      const nySakslisteId = (SAKSLISTER.at(-1)?.sakslisteId ?? 0) + 1;
      SAKSLISTER.push(lagNySaksliste({ sakslisteId: nySakslisteId }));
      return HttpResponse.json({ sakslisteId: nySakslisteId });
    }),
  ];
};

const meta = preview.meta({
  component: EndreSakslisterPanel,
  decorators: [withIntl, withQueryClient],
  args: {
    valgtAvdelingEnhet: '5555',
    avdelingensSaksbehandlere: [
      {
        brukerIdent: 'R23233',
        navn: 'Ola Nordmann',
        ansattAvdeling: '1234',
      },
    ],
  },
  render: function Render(args) {
    const { data: kodeverkLos } = useQuery(losKodeverkOptions());
    return kodeverkLos ? <EndreSakslisterPanel {...args} /> : <LoadingPanel />;
  },
});

export const ToSakslister = meta.story({
  beforeEach({ msw }) {
    msw.use(
      ...lagHandlersMedSakslister([
        lagNySaksliste({
          sakslisteId: 1,
          navn: 'A00 Hurtig kø',
          sortering: {
            sorteringType: 'BEHFRIST',
            fra: 1,
            til: 4,
            periodefilter: 'RELATIV_PERIODE_DAGER',
          },
          behandlingTyper: ['BT-002'],
          fagsakYtelseTyper: ['FP'],
          sorteringTyper: [{ sorteringType: 'BEHFRIST', feltType: 'DATO' }],
          andreKriterie: {
            inkluder: [],
            ekskluder: ['PAPIRSOKNAD', 'TIL_BESLUTTER'],
          },
          gjeldendeStatistikk: {
            alleOppgaver: 33,
            tilgjengeligeOppgaver: 25,
            behandlingerPåVent: 22,
          },
        }),
        lagNySaksliste({
          sakslisteId: 2,
          navn: 'A02 - Registrere papirsøknad',
          gjeldendeStatistikk: {
            alleOppgaver: 12,
            tilgjengeligeOppgaver: 8,
            behandlingerPåVent: 10,
          },
        }),
      ]),
    );
  },
});

export const IngenSakslister = meta.story({
  beforeEach({ msw }) {
    msw.use(...lagHandlersMedSakslister([]));
  },
});
