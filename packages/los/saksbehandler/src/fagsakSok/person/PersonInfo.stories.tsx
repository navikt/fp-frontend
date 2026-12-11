import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { DiskresjonskodeType } from '../../kodeverk/diskresjonskodeType';
import { PersonInfo } from './PersonInfo';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const meta = preview.meta({
  title: 'søk/PersonInfo',
  component: PersonInfo,
  decorators: [withIntl],
});

export const PersonkortMedDiskresjonskodeForMann = meta.story({
  args: {
    person: {
      navn: 'Espen Utvikler',
      kjønn: 'M',
      diskresjonskode: DiskresjonskodeType.KODE7,
      fødselsdato: '1980-10-10',
      fødselsnummer: '23232332123',
      aktørId: '111111',
      språkkode: '-',
    },
  },
});

export const PersonkortForDødKvinne = meta.story({
  args: {
    person: {
      navn: 'Olga Pettersen',
      kjønn: 'K',
      fødselsdato: '1980-10-10',
      dødsdato: '2020-10-10',
      fødselsnummer: '23232332123',
      aktørId: '111111',
      språkkode: '-',
    },
  },
});
