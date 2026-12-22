import { useForm } from 'react-hook-form';

import { RhfForm } from '@navikt/ft-form-hooks';
import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';
import type { KriterieFilterDto } from '@navikt/fp-types';

import preview from '../../../../.storybook/preview';
import { mockHttp } from '../../../../testdata/mockHttp';
import { kriterieFilterOptions, losKodeverkOptions } from '../../../data/fplosAvdelingslederApi';
import { AndreKriterierVelger } from './AndreKriterierVelger';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const kriterieFilterMock = {
  BARE_FAR_RETT: { andreKriterierType: 'BARE_FAR_RETT', valgbarForYtelseTyper: ['FP'], valgbarForBehandlingTyper: [] },
  KLAGE_PÅ_TILBAKEBETALING: {
    andreKriterierType: 'KLAGE_PÅ_TILBAKEBETALING',
    valgbarForYtelseTyper: [],
    valgbarForBehandlingTyper: ['BT-003'],
  },
} satisfies Record<string, KriterieFilterDto>;

const defaultMswHandlers = [
  mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
  mockHttp.get('KODEVERK_KRITERIE_FILTER', () => HttpResponse.json(kriterieFilterMock)),
  mockHttp.post('ENDRE_EKSISTERENDE_SAKSLISTE', () => new HttpResponse(null, { status: 200 })),
];

const meta = preview.meta({
  title: 'los/avdelingsleder/behandlingskoer/AndreKriterierVelger',
  component: AndreKriterierVelger,
  decorators: [withIntl, withQueryClient],
  beforeEach({ msw }) {
    msw.use(...defaultMswHandlers);
  },
});

const lagRender = (defaultValues: Record<string, unknown>) => {
  const AndreKriterierVelgerStory = () => {
    const formMethods = useForm({ defaultValues });

    const alleKodeverk = useQuery(losKodeverkOptions()).data;
    const filter = useQuery(kriterieFilterOptions()).data;

    return alleKodeverk && filter ? (
      <RhfForm formMethods={formMethods}>
        <AndreKriterierVelger />
      </RhfForm>
    ) : (
      <LoadingPanel />
    );
  };
  return AndreKriterierVelgerStory;
};

export const Default = meta.story({
  render: lagRender({
    fagsakYtelseTyper: [],
    behandlingTyper: [],
    andreKriterie: { inkluder: ['ARBEID_INNTEKT'], ekskluder: [] },
  }),
});

export const MedFpOgFørstegang = meta.story({
  render: lagRender({
    fagsakYtelseTyper: ['FP'],
    behandlingTyper: ['BT-002'],
    andreKriterie: { inkluder: ['ARBEID_INNTEKT'], ekskluder: [] },
  }),
});

export const MedEngangsstønad = meta.story({
  render: lagRender({
    fagsakYtelseTyper: ['ES'],
    behandlingTyper: [],
    andreKriterie: { inkluder: ['BARE_FAR_RETT'], ekskluder: [] },
  }),
});
