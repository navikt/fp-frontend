import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';
import { action } from 'storybook/actions';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { mockHttp } from '../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../data/fplosSaksbehandlerApi';
import { SøkResultat } from './SøkResultat';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'søk/SøkResultat',
  component: SøkResultat,
  decorators: [withIntl, withQueryClient],

  args: {
    åpneFagsak: action('åpneFagsak'),
    selectOppgaveCallback: action('onSelectOppgave'),
  },

  beforeEach({ msw }) {
    msw.use(mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)));
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    return alleKodeverk ? <SøkResultat {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story({
  args: {
    fagsaker: [
      {
        saksnummer: '12213234',
        aktørId: '',
        fagsakYtelseType: 'FP',
        status: 'UBEH',
        person: {
          navn: 'Espen Utvikler',
          fødselsdato: '1980-10-10',
          aktørId: '1234',

          fødselsnummer: '1010',
          kjønn: 'M',
          språkkode: 'NB',
        },
        barnFødt: '2019-12-12',
        opprettet: '',
        relasjonsRolleType: '-',
      },
    ],
    fagsakOppgaver: [
      {
        id: 1,
        reservasjonStatus: {
          erReservert: false,
        },
        saksnummer: '12213234',
        personnummer: '1010',
        navn: 'Espen Utvikler',
        system: 'FPSAK',
        behandlingstype: 'BT-002',
        opprettetTidspunkt: '2020-01-01',
        behandlingsfrist: '2020-01-01',
        fagsakYtelseType: 'FP',
        erTilSaksbehandling: true,
        behandlingId: '12344',
        andreKriterier: [],
      },
    ],
  },
});
