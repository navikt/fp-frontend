import { useForm } from 'react-hook-form';

import { RhfForm } from '@navikt/ft-form-hooks';
import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../../.storybook/preview';
import { mockHttp } from '../../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../../data/fplosAvdelingslederApi';
import { SorteringVelger } from './SorteringVelger';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/behandlingskoer/SorteringVelger',
  component: SorteringVelger,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.post('ENDRE_EKSISTERENDE_SAKSLISTE', () => new HttpResponse(null, { status: 200 })),
    );
  },

  render: function Render(args) {
    const formMethods = useForm({
      defaultValues: {
        behandlingTyper: ['BT-002', 'BT-006'],
        sortering: {
          sorteringType: 'BEHFRIST',
          fra: 2,
          til: 3,
          fomDato: '2020-01-10',
          tomDato: '2020-10-01',
          periodefilter: 'FAST_PERIODE',
        },
      },
    });

    const { data: kodeverkLos } = useQuery(losKodeverkOptions());

    return kodeverkLos ? (
      <RhfForm formMethods={formMethods}>
        <SorteringVelger {...args} />
      </RhfForm>
    ) : (
      <LoadingPanel />
    );
  },
});

export const SorteringsvelgerNårMangeBehandlingstyperErValgt = meta.story({
  args: {
    muligeSorteringer: [
      { sorteringType: 'BEHFRIST', feltType: 'DATO' },
      { sorteringType: 'OPPRBEH', feltType: 'DATO' },
      { sorteringType: 'FORSTONAD', feltType: 'DATO' },
    ],
  },
});

export const SorteringsvelgerNårDynamiskPeriodeErValgt = meta.story({
  args: {
    muligeSorteringer: [
      { sorteringType: 'BEHFRIST', feltType: 'DATO' },
      { sorteringType: 'FORSTONAD', feltType: 'DATO' },
    ],
  },
  render: function Render(args) {
    const formMethods = useForm({
      defaultValues: {
        sortering: {
          sorteringType: 'BEHFRIST',
          fra: 2,
          til: 3,
          periodefilter: 'RELATIV_PERIODE_DAGER',
        },
      },
    });

    const { data: kodeverkLos } = useQuery(losKodeverkOptions());

    return kodeverkLos ? (
      <RhfForm formMethods={formMethods}>
        <SorteringVelger {...args} />
      </RhfForm>
    ) : (
      <LoadingPanel />
    );
  },
});

export const SorteringsvelgerNårKunTilbakekrevingErValgt = meta.story({
  args: {
    muligeSorteringer: [
      { sorteringType: 'BEHFRIST', feltType: 'DATO' },
      { sorteringType: 'OPPRBEH', feltType: 'DATO' },
      { sorteringType: 'FORSTONAD', feltType: 'DATO' },
      { sorteringType: 'BELOP', feltType: 'HELTALL' },
      { sorteringType: 'FEILUTBETALINGSTART', feltType: 'DATO' },
    ],
  },
  render: function Render(args) {
    const formMethods = useForm({
      defaultValues: {
        behandlingTyper: ['BT-007'],
        sortering: {
          sorteringType: 'BELOP',
          periodefilter: 'RELATIV_PERIODE_DAGER',
          fra: 0,
          til: 1000,
        },
      },
    });

    const { data: kodeverkLos } = useQuery(losKodeverkOptions());

    return kodeverkLos ? (
      <RhfForm formMethods={formMethods}>
        <button
          type="button"
          data-testid="endre-behandlingstyper"
          onClick={() => formMethods.setValue('behandlingTyper', ['BT-007', 'BT-003'])}
        >
          Knapp for å trigge endring av behandlingstyper
        </button>
        <SorteringVelger {...args} />
      </RhfForm>
    ) : (
      <LoadingPanel />
    );
  },
});
