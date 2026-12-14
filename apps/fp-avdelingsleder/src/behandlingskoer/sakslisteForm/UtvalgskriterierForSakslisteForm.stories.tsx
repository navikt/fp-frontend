import { LoadingPanel } from '@navikt/ft-ui-komponenter';
import { useQuery } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';

import { alleKodeverkLos, getIntlDecorator, withQueryClient } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { lagNySaksliste } from '../../../testdata/lagNySaksliste';
import { losKodeverkOptions, LosUrl } from '../../data/fplosAvdelingslederApi';
import { UtvalgskriterierForSakslisteForm } from './UtvalgskriterierForSakslisteForm';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'los/avdelingsleder/behandlingskoer/UtvalgskriterierForSakslisteForm',
  component: UtvalgskriterierForSakslisteForm,
  decorators: [withIntl, withQueryClient],

  beforeEach({ msw }) {
    msw.use(
      http.get(LosUrl.KODEVERK_LOS, () => HttpResponse.json(alleKodeverkLos)),
      http.get(LosUrl.OPPGAVE_ANTALL, () => HttpResponse.json(1)),
      http.post(LosUrl.ENDRE_EKSISTERENDE_SAKSLISTE, () => new HttpResponse(null, { status: 204 })),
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
