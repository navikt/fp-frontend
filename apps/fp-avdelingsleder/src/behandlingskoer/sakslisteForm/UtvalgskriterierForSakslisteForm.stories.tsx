import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { lagNySaksliste } from '../../../testdata/lagNySaksliste';
import { mockHttp } from '../../../testdata/mockHttp';
import { losKodeverkOptions } from '../../data/fplosAvdelingslederApi';
import { UtvalgskriterierForSakslisteForm } from './UtvalgskriterierForSakslisteForm';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/behandlingskoer/UtvalgskriterierForSakslisteForm',
  component: UtvalgskriterierForSakslisteForm,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      mockHttp.get('KODEVERK_LOS', () => HttpResponse.json(alleKodeverkLos)),
      mockHttp.get('OPPGAVE_ANTALL', () => HttpResponse.json(1)),
      mockHttp.post('ENDRE_EKSISTERENDE_SAKSLISTE', () => new HttpResponse(null, { status: 204 })),
    );
  },

  args: {
    valgtAvdelingEnhet: '',
  },

  render: function Render(args) {
    const { data: kodeverkLos } = useQuery(losKodeverkOptions());

    return kodeverkLos ? <UtvalgskriterierForSakslisteForm {...args} /> : <LoadingPanel />;
  },
});

export const MedGittNavn = meta.story({
  args: {
    valgtSaksliste: lagNySaksliste({ navn: 'liste' }),
  },
});
