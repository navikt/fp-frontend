import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import type { NøkkeltallBehandlingFørsteUttakDto } from '@navikt/fp-types';

import preview from '../../../.storybook/preview';
import { mockHttp } from '../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../data/fplosAvdelingslederApi';
import { OppgaverSomErApneEllerPaVentPanel } from './OppgaverSomErApneEllerPaVentPanel';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const OPPGAVER_ÅPNE_ELLER_PÅ_VENT = [
  {
    behandlingVenteStatus: 'PÅ_VENT',
    behandlingType: 'BT-002',
    førsteUttakMåned: dayjs().startOf('month').format(ISO_DATE_FORMAT),
    antall: 2,
  },
  {
    behandlingVenteStatus: 'IKKE_PÅ_VENT',
    behandlingType: 'BT-002',
    førsteUttakMåned: dayjs().startOf('month').format(ISO_DATE_FORMAT),
    antall: 5,
  },
  {
    behandlingVenteStatus: 'IKKE_PÅ_VENT',
    behandlingType: 'BT-004',
    førsteUttakMåned: dayjs().startOf('month').subtract(4, 'M').format(ISO_DATE_FORMAT),
    antall: 2,
  },
  {
    behandlingVenteStatus: 'IKKE_PÅ_VENT',
    behandlingType: 'BT-003',
    antall: 2,
  },
  {
    behandlingVenteStatus: 'PÅ_VENT',
    behandlingType: 'BT-003',
    antall: 6,
  },
  {
    behandlingVenteStatus: 'IKKE_PÅ_VENT',
    behandlingType: 'BT-004',
    antall: 5,
  },
  {
    behandlingVenteStatus: 'PÅ_VENT',
    behandlingType: 'BT-004',
    førsteUttakMåned: dayjs().startOf('month').subtract(4, 'M').format(ISO_DATE_FORMAT),
    antall: 6,
  },
  {
    behandlingVenteStatus: 'PÅ_VENT',
    behandlingType: 'BT-006',
    førsteUttakMåned: dayjs().startOf('month').subtract(10, 'M').format(ISO_DATE_FORMAT),
    antall: 3,
  },
  {
    behandlingVenteStatus: 'IKKE_PÅ_VENT',
    behandlingType: 'BT-006',
    førsteUttakMåned: dayjs().startOf('month').subtract(10, 'M').format(ISO_DATE_FORMAT),
    antall: 5,
  },
] satisfies NøkkeltallBehandlingFørsteUttakDto[];

const meta = preview.meta({
  title: 'los/avdelingsleder/nokkeltall/OppgaverSomErApneEllerPaVentPanel',
  component: OppgaverSomErApneEllerPaVentPanel,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('HENT_OPPGAVER_APNE_ELLER_PA_VENT', () => HttpResponse.json(OPPGAVER_ÅPNE_ELLER_PÅ_VENT)),
    );
  },

  args: {
    height: 300,
    valgtAvdelingEnhet: '1',
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    return alleKodeverk ? <OppgaverSomErApneEllerPaVentPanel {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story();
