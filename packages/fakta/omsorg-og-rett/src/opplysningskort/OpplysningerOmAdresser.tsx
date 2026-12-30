import { FormattedMessage } from 'react-intl';

import { HGrid } from '@navikt/ds-react';

import { Personopplysninger } from '@navikt/fp-fakta-felles';
import { type AlleKodeverk, type Personoversikt } from '@navikt/fp-types';

import { EkspansjonsKort } from '../components/ekspansjonsKort/EkspansjonsKort';

interface Props {
  personoversikt: Personoversikt;
  alleKodeverk: AlleKodeverk;
}

export const OpplysningerOmAdresser = ({ personoversikt: { bruker, annenPart, barn }, alleKodeverk }: Props) => {
  const annenpartAdresser = annenPart?.adresser ?? [];
  const barnAdresser = barn.flatMap(b => b.adresser);
  return (
    <EkspansjonsKort
      tittel={
        <FormattedMessage
          id="OpplysningsKort.AdresseTittel"
          values={{
            adresseCountSoker: bruker.adresser.length,
            adresseCountAnnenpart: annenpartAdresser.length > 0 ? annenpartAdresser.length : 'none',
            adresseCountBarn: barnAdresser.length > 0 ? barnAdresser.length : 'none',
          }}
        />
      }
      kilde="FOLKEREGISTER"
    >
      <HGrid columns="repeat(auto-fit, minmax(min(100%, 40rem), 1fr))" gap="space-16">
        <Personopplysninger
          showIcon={false}
          alleKodeverk={alleKodeverk}
          rolle="BRUKER"
          navn={bruker.navn}
          adresser={bruker.adresser}
          sivilstand={bruker.sivilstand}
        />
        {annenPart && annenPart.adresser.length > 0 && (
          <Personopplysninger
            showIcon={false}
            navn={annenPart.navn}
            alleKodeverk={alleKodeverk}
            adresser={annenPart.adresser}
            sivilstand={annenPart.sivilstand}
            rolle="ANNEN_PART"
          />
        )}
        {barn.map(b => (
          <Personopplysninger
            key={b.aktørId}
            showIcon={false}
            navn={b.navn}
            alleKodeverk={alleKodeverk}
            adresser={b.adresser}
            rolle="BARN"
          />
        ))}
      </HGrid>
    </EkspansjonsKort>
  );
};
