import { FormattedMessage, RawIntlProvider } from 'react-intl';

import { BodyShort, Box, Detail, HStack, Label, VStack } from '@navikt/ds-react';
import { GenderIcon } from '@navikt/ft-ui-komponenter';
import { createIntl, dateFormat } from '@navikt/ft-utils';

import type { AlleKodeverk, NavBrukerKjønn, Personadresse, SivilstandType } from '@navikt/fp-types';

import { AdresseTabell } from '../adresser/AdresseTabell';

import messages from '../../../i18n/nb_NO.json';

const intl = createIntl(messages);

interface Props {
  rolle?: 'BARN' | 'BRUKER' | 'ANNEN_PART';
  alleKodeverk: AlleKodeverk;
  harSammeAdresser?: boolean;
  navn?: string;
  sivilstand?: SivilstandType;
  dødsdato?: string | null;
  fødselsdato?: string;
  adresser: Personadresse[];
  kjønn?: NavBrukerKjønn;
  showIcon?: boolean;
}

export const Personopplysninger = ({
  rolle = 'BRUKER',
  alleKodeverk,
  harSammeAdresser,
  navn,
  kjønn,
  sivilstand,
  fødselsdato,
  dødsdato,
  adresser,
  showIcon = true,
}: Props) => {
  const isChild = rolle === 'BARN';
  return (
    <RawIntlProvider value={intl}>
      <Box background="neutral-moderate" padding="space-16" borderRadius="8" aria-label={navn}>
        <VStack gap="space-4">
          <HStack gap="space-20">
            {showIcon && (
              <div>
                <GenderIcon gender={isChild ? '-' : kjønn} isChild={isChild} size="medium" />
              </div>
            )}
            <div>
              <HStack gap="space-16">
                <Label>
                  <FormattedMessage id="PersonPanel.RolleOgNavn" values={{ rolle, navn }} />
                </Label>
                {isChild && fødselsdato && !dødsdato && (
                  <BodyShort>
                    <FormattedMessage id="PersonPanel.Fodt" values={{ dato: dateFormat(fødselsdato) }} />
                  </BodyShort>
                )}
                {dødsdato && (
                  <BodyShort>
                    <FormattedMessage id="PersonPanel.Dod" values={{ dato: dateFormat(dødsdato) }} />
                  </BodyShort>
                )}
              </HStack>
              {!isChild && sivilstand && (
                <Detail aria-label="Sivilstand">
                  {alleKodeverk['SivilstandType'].find(s => s.kode === sivilstand)?.navn}
                </Detail>
              )}
            </div>
          </HStack>
          <Detail>
            {rolle === 'BARN' && <FormattedMessage id="PersonPanel.Beskrivelse.Barn" values={{ rolle }} />}
            {rolle === 'BRUKER' && <FormattedMessage id="PersonPanel.Beskrivelse.Bruker" values={{ rolle }} />}
            {rolle === 'ANNEN_PART' && <FormattedMessage id="PersonPanel.Beskrivelse.Annenpart" values={{ rolle }} />}
          </Detail>
          <AdresseTabell
            harSammeAdresser={harSammeAdresser}
            adresser={adresser}
            adresseKodeverk={alleKodeverk['AdresseType']}
            erAnnenpart={rolle === 'ANNEN_PART'}
          />
        </VStack>
      </Box>
    </RawIntlProvider>
  );
};
