import { useForm } from 'react-hook-form';

import { RhfForm } from '@navikt/ft-form-hooks';
import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../../.storybook/preview';
import { mockHttp } from '../../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../../data/fplosAvdelingslederApi';
import { FagsakYtelseTypeVelger } from './FagsakYtelseTypeVelger';

import messages from '../../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/behandlingskoer/FagsakYtelseTypeVelger',
  component: FagsakYtelseTypeVelger,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.post('ENDRE_EKSISTERENDE_SAKSLISTE', () => new HttpResponse(null, { status: 200 })),
    );
  },

  render: function Render() {
    const formMethods = useForm({
      defaultValues: {
        fagsakYtelseTyper: ['FP', 'ES'],
      },
    });

    //Må hente data til cache før testa komponent blir kalla
    const alleKodeverk = useQuery(losKodeverkOptions()).data;

    return alleKodeverk ? (
      <RhfForm formMethods={formMethods}>
        <FagsakYtelseTypeVelger />
      </RhfForm>
    ) : (
      <LoadingPanel />
    );
  },
});

export const Default = meta.story();
