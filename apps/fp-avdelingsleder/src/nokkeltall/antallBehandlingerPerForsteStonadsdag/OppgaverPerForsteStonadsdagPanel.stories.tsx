import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { oppgaverFørsteStønadsdagPerMnd } from '../../../testdata/oppgaverFørsteStønadsdagPerMnd';
import { losKodeverkOptions, LosUrl } from '../../data/fplosAvdelingslederApi';
import { OppgaverPerForsteStonadsdagPanel } from './OppgaverPerForsteStonadsdagPanel';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/nokkeltall/OppgaverPerForsteStonadsdagPanel',
  component: OppgaverPerForsteStonadsdagPanel,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      http.get(LosUrl.KODEVERK_LOS, () => HttpResponse.json(alleKodeverkLos)),
      http.get(encodeURI(LosUrl.HENT_OPPGAVER_PER_FORSTE_STONADSDAG_MND), () =>
        HttpResponse.json(oppgaverFørsteStønadsdagPerMnd),
      ),
    );
  },

  args: {
    height: 300,
    valgtAvdelingEnhet: '1',
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    return alleKodeverk ? <OppgaverPerForsteStonadsdagPanel {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story();
