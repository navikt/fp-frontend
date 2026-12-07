import { FormattedMessage, RawIntlProvider } from 'react-intl';

import { Heading, VStack } from '@navikt/ds-react';
import { createIntl } from '@navikt/ft-utils';
import dayjs from 'dayjs';

import type { DokumentasjonVurderingBehov } from '@navikt/fp-types';

import { UttakDokumentasjonFaktaForm } from './components/UttakDokumentasjonFaktaForm';

import messages from '../i18n/nb_NO.json';

const intl = createIntl(messages);

interface Props {
  dokumentasjonVurderingBehov: DokumentasjonVurderingBehov[];
}

export const UttakDokumentasjonFaktaIndex = ({ dokumentasjonVurderingBehov }: Props) => {
  const sorterteBehov = dokumentasjonVurderingBehov.toSorted((krav1, krav2) => dayjs(krav1.fom).diff(dayjs(krav2.fom)));

  return (
    <RawIntlProvider value={intl}>
      <VStack gap="space-16">
        <Heading size="small" level="2">
          <FormattedMessage id="UttakDokumentasjonFaktaIndex.Heading" />
        </Heading>
        <UttakDokumentasjonFaktaForm dokumentasjonVurderingBehov={sorterteBehov} />
      </VStack>
    </RawIntlProvider>
  );
};
