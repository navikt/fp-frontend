import { type PropsWithChildren, type ReactNode, useId } from 'react';

import { Box, ExpansionCard, HStack, VStack } from '@navikt/ds-react';

import { type FaktaKilde, getLabelForFaktaKilde } from '@navikt/fp-fakta-felles';

interface Props {
  kilde?: FaktaKilde;
  tittel: ReactNode;
  defaultOpen?: boolean;
}

export const EkspansjonsKort = ({ tittel, kilde, defaultOpen, children }: PropsWithChildren<Props>) => {
  const id = useId();

  return (
    <ExpansionCard aria-labelledby={id} size="small" defaultOpen={defaultOpen}>
      <ExpansionCard.Header>
        <HStack gap="space-16" wrap={false}>
          <div>
            <ExpansionCard.Title id={id} size="small">
              {tittel}
            </ExpansionCard.Title>
            {kilde && <ExpansionCard.Description>{getLabelForFaktaKilde(kilde)}</ExpansionCard.Description>}
          </div>
        </HStack>
      </ExpansionCard.Header>
      <ExpansionCard.Content>
        <Box padding="space-16" background="neutral-soft" borderRadius="4">
          <VStack gap="space-16">{children}</VStack>
        </Box>
      </ExpansionCard.Content>
    </ExpansionCard>
  );
};
