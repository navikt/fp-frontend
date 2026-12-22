import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import type { NøkkeltallBehandlingVentefristUtløperDto } from '@navikt/fp-types';

import preview from '../../../.storybook/preview';
import { mockHttp } from '../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../data/fplosAvdelingslederApi';
import { VentefristUtløperPanel } from './VentefristUtløperPanel';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const BEHANDLINGER_PÅ_VENT = [
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-29',
    antall: 50,
  },
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-28',
    antall: 10,
  },
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-31',
    antall: 125,
  },
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-33',
    antall: 25,
  },
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-34',
    antall: 40,
  },
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-32',
    antall: 75,
  },
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-35',
    antall: 20,
  },
  {
    fagsakYtelseType: 'FP',
    fristUke: '2025-30',
    antall: 20,
  },
  {
    fagsakYtelseType: 'ES',
    fristUke: '2025-35',
    antall: 14,
  },
  {
    fagsakYtelseType: 'ES',
    fristUke: '2025-29',
    antall: 4,
  },
  {
    fagsakYtelseType: 'SVP',
    fristUke: '2025-33',
    antall: 11,
  },
  {
    fagsakYtelseType: 'SVP',
    fristUke: '2025-27',
    antall: 12,
  },
] satisfies NøkkeltallBehandlingVentefristUtløperDto[];

const meta = preview.meta({
  title: 'los/avdelingsleder/nokkeltall/VentefristUtløperPanel',
  component: VentefristUtløperPanel,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('HENT_BEHANDLINGER_FRISTUTLOP', () => HttpResponse.json(BEHANDLINGER_PÅ_VENT)),
    );
  },

  args: {
    height: 300,
    valgtAvdelingEnhet: '1',
  },

  render: function Render(props) {
    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    return alleKodeverk ? <VentefristUtløperPanel {...props} /> : <LoadingPanel />;
  },
});

export const Default = meta.story();
