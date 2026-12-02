import { FormattedMessage } from 'react-intl';

import { Box, Detail, HStack, Label, VStack } from '@navikt/ds-react';
import { GenderIcon } from '@navikt/ft-ui-komponenter';
import { dateFormat } from '@navikt/ft-utils';

import type { NavBrukerKjønn } from '@navikt/fp-types';

interface PartBoxProps {
  navn: string;
  kjønn: NavBrukerKjønn;
  søknadsdato: string;
  dekningsgrad: number | undefined;
}

export const DekningsgradVisning = ({ navn, kjønn, søknadsdato, dekningsgrad }: PartBoxProps) => (
  <Box background="brand-blue-moderateA" padding="space-20" borderColor="neutral" borderRadius="4">
    <VStack gap="space-8">
      <HStack gap="space-16" align="center">
        <GenderIcon gender={kjønn} size="medium" />
        <VStack gap="space-0">
          <Label size="medium">{navn}</Label>
          <Detail>
            <FormattedMessage
              id="DekningsgradAP.SøknadSendt"
              values={{ dato: dateFormat(søknadsdato, { month: 'long' }) }}
            />
          </Detail>
        </VStack>
      </HStack>
      <Label size="medium">
        <FormattedMessage id="DekningsgradAP.HarValgt" values={{ dekningsgrad }} />
      </Label>
    </VStack>
  </Box>
);
