import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import type { OppgaverForAvdeling } from '@navikt/fp-types';

import preview from '../../.storybook/preview';
import { mockHttp } from '../../testdata/mockHttp';
import { losKodeverkOptions, oppgaverForAvdelingOptions } from '../data/fplosAvdelingslederApi';
import { NøkkeltallbokserPanel } from './NøkkeltallbokserPanel';

import messages from '../../i18n/nb_NO.json';

const OPPGAVER_FOR_AVDELING = [
  {
    fagsakYtelseType: 'FP',
    behandlingType: 'BT-002',
    tilBehandling: true,
    antall: 10,
  },
  {
    fagsakYtelseType: 'ES',
    behandlingType: 'BT-003',
    tilBehandling: true,
    antall: 4,
  },
  {
    fagsakYtelseType: 'ES',
    behandlingType: 'BT-004',
    tilBehandling: true,
    antall: 14,
  },
  {
    fagsakYtelseType: 'ES',
    behandlingType: 'BT-004',
    tilBehandling: false,
    antall: 4,
  },
  {
    fagsakYtelseType: 'FP',
    behandlingType: 'BT-007',
    tilBehandling: false,
    antall: 6,
  },
  {
    fagsakYtelseType: 'FP',
    behandlingType: 'BT-006',
    tilBehandling: true,
    antall: 3,
  },
  {
    fagsakYtelseType: 'SVP',
    behandlingType: 'BT-008',
    tilBehandling: false,
    antall: 2,
  },
  {
    fagsakYtelseType: 'ES',
    behandlingType: 'BT-009',
    tilBehandling: true,
    antall: 1,
  },
] satisfies OppgaverForAvdeling[];

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/status/NøkkeltallbokserPanel',
  component: NøkkeltallbokserPanel,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('HENT_OPPGAVER_FOR_AVDELING', () => HttpResponse.json(OPPGAVER_FOR_AVDELING)),
    );
  },

  args: {
    valgtAvdelingEnhet: '1',
    children: <div>Avdelingsvelger</div>,
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    const oppgaverForAvdeling = useQuery(oppgaverForAvdelingOptions(props.valgtAvdelingEnhet)).data;
    return alleKodeverk && oppgaverForAvdeling.length > 0 ? <NøkkeltallbokserPanel {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story();
