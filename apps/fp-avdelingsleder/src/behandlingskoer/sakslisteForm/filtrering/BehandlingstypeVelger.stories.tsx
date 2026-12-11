import { useForm } from 'react-hook-form';

import { RhfForm } from '@navikt/ft-form-hooks';
import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../../.storybook/preview';
import { losKodeverkOptions, LosUrl } from '../../../data/fplosAvdelingslederApi';
import { BehandlingstypeVelger } from './BehandlingstypeVelger';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/behandlingskoer/BehandlingstypeVelger',
  component: BehandlingstypeVelger,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      http.get(LosUrl.KODEVERK_LOS, () => HttpResponse.json(alleKodeverkLos)),
      http.post(LosUrl.ENDRE_EKSISTERENDE_SAKSLISTE, () => new HttpResponse(null, { status: 200 })),
    );
  },

  render: function Render() {
    const formMethods = useForm({
      defaultValues: {
        behandlingTyper: ['BT-002'],
      },
    });

    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;

    return alleKodeverk ? (
      <RhfForm formMethods={formMethods}>
        <BehandlingstypeVelger />
      </RhfForm>
    ) : (
      <LoadingPanel />
    );
  },
});

export const Default = meta.story();
