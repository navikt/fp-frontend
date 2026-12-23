import { type ReactNode, useId } from 'react';
import { FormattedMessage, RawIntlProvider } from 'react-intl';

import { ArrowLeftIcon, ArrowRightIcon, XMarkIcon } from '@navikt/aksel-icons';
import { Box, Button, Heading, HStack, VStack } from '@navikt/ds-react';
import { createIntl } from '@navikt/ft-utils';

import messages from '../i18n/nb_NO.json';

const intl = createIntl(messages);

interface Props {
  overskrift: ReactNode;
  handling?: ReactNode;
  children: ReactNode;
  velgForrigePeriode: () => void;
  velgNestePeriode: () => void;
  lukkPeriode: () => void;
}

export const Periodedetaljer = ({
  overskrift,
  handling,
  children,
  velgForrigePeriode,
  velgNestePeriode,
  lukkPeriode,
}: Props) => {
  const overskriftId = useId();

  const topp = (
    <HStack align="center" justify="space-between">
      <Heading id={overskriftId} level="3" size="small">
        {overskrift}
      </Heading>
      {handling}
      <RawIntlProvider value={intl}>
        <HStack gap="space-8" align="center">
          <Button
            data-color="neutral"
            size="xsmall"
            icon={<ArrowLeftIcon aria-hidden />}
            onClick={velgForrigePeriode}
            variant="secondary"
            type="button"
            title={intl.formatMessage({ id: 'Periodedetaljer.ForrigePeriode' })}
          >
            <FormattedMessage id="Periodedetaljer.Forrige" />
          </Button>
          <Button
            data-color="neutral"
            size="xsmall"
            icon={<ArrowRightIcon aria-hidden />}
            onClick={velgNestePeriode}
            variant="secondary"
            type="button"
            iconPosition="right"
            title={intl.formatMessage({ id: 'Periodedetaljer.NestePeriode' })}
          >
            <FormattedMessage id="Periodedetaljer.Neste" />
          </Button>
          <Button
            data-color="neutral"
            size="xsmall"
            icon={<XMarkIcon aria-hidden />}
            onClick={lukkPeriode}
            variant="tertiary"
            type="button"
            title={intl.formatMessage({ id: 'Periodedetaljer.LukkPeriode' })}
          />
        </HStack>
      </RawIntlProvider>
    </HStack>
  );

  return (
    <Box as="section" aria-labelledby={overskriftId} borderWidth="1" padding="space-16" borderRadius="4">
      <VStack gap="space-16">
        {topp}
        {children}
      </VStack>
    </Box>
  );
};
