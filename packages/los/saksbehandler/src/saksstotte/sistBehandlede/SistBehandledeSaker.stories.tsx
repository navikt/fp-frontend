import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import { type OppgaveDtoMedStatus } from '@navikt/fp-types';

import preview from '../../../.storybook/preview';
import { mockHttp } from '../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../data/fplosSaksbehandlerApi';
import { SistBehandledeSaker } from './SistBehandledeSaker';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'saksstotte/SistBehandledeSaker',
  component: SistBehandledeSaker,
  decorators: [withIntl, withQueryClient],
  args: {
    åpneFagsak: action('åpneFagsak'),
  },
  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    return alleKodeverk ? <SistBehandledeSaker {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('TIDLIGERE_RESERVERTE', () =>
        HttpResponse.json([
          {
            id: 1,
            personnummer: '334342323',
            navn: 'Espen Utvikler',
            saksnummer: '13232323',
            oppgaveBehandlingStatus: 'UNDER_ARBEID',
            reservasjonStatus: {
              erReservert: true,
              reservertAvNavn: 'Ola Nordmann',
            },
            andreKriterier: [],
            behandlingId: '1',
            behandlingsfrist: '2024-01-01',
            behandlingstype: 'BT-002',
            erTilSaksbehandling: true,
            fagsakYtelseType: 'FP',
            opprettetTidspunkt: '2024-01-01',
            system: 'FPSAK',
          } satisfies OppgaveDtoMedStatus,
        ]),
      ),
    );
  },
});

export const IngenBehandlinger = meta.story({
  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('TIDLIGERE_RESERVERTE', () => HttpResponse.json<OppgaveDtoMedStatus[]>([])),
    );
  },
});
