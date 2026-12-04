import { useId } from 'react';
import { FormattedMessage } from 'react-intl';

import { ExpansionCard, Table } from '@navikt/ds-react';

import type {
  AlleKodeverk,
  ArbeidsgiverOpplysningerPerId,
  Feriepengegrunnlag,
  FeriepengegrunnlagAndel,
} from '@navikt/fp-types';

import { FeriepengerPrÅr } from './FeriepengerPrÅr';

interface Props {
  feriepengegrunnlag: Feriepengegrunnlag;
  alleKodeverk: AlleKodeverk;
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
}

export const FeriepengerPanel = ({ feriepengegrunnlag, alleKodeverk, arbeidsgiverOpplysningerPerId }: Props) => {
  const tittelId = useId();

  const { andeler } = feriepengegrunnlag;

  if (andeler.length === 0) {
    return null;
  }

  const opptjeningsår = finnListeMedOpptjeningsår(andeler);

  return (
    <ExpansionCard size="small" aria-labelledby={tittelId}>
      <ExpansionCard.Header>
        <ExpansionCard.Title id={tittelId} size="small" as="h3">
          <FormattedMessage id="TilkjentYtelse.Feriepenger.Tittel" />
        </ExpansionCard.Title>
      </ExpansionCard.Header>
      <ExpansionCard.Content>
        <Table aria-labelledby={tittelId}>
          <Table.Header>
            <Table.Row shadeOnHover={false}>
              <Table.HeaderCell scope="col" textSize="small">
                <FormattedMessage id="TilkjentYtelse.Feriepenger.Opptjeningsår" />
              </Table.HeaderCell>
              <Table.HeaderCell scope="col" textSize="small">
                <FormattedMessage id="TilkjentYtelse.Feriepenger.AndelNavn" />
              </Table.HeaderCell>
              <Table.HeaderCell scope="col" textSize="small" align="right">
                <FormattedMessage id="TilkjentYtelse.Feriepenger.GrunnlagRefusjon" />
              </Table.HeaderCell>
              <Table.HeaderCell scope="col" textSize="small" align="right">
                <FormattedMessage id="TilkjentYtelse.Feriepenger.GrunnlagSøker" />
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          {opptjeningsår.map(år => (
            <FeriepengerPrÅr
              key={`tabell_${år}`}
              alleAndeler={andeler}
              opptjeningsår={år}
              alleKodeverk={alleKodeverk}
              arbeidsgiverOpplysningerPerId={arbeidsgiverOpplysningerPerId}
            />
          ))}
        </Table>
      </ExpansionCard.Content>
    </ExpansionCard>
  );
};

const finnListeMedOpptjeningsår = (andeler: FeriepengegrunnlagAndel[]) => {
  const årsliste = andeler.map(andel => andel.opptjeningsår).sort((a, b) => a - b);
  return [...new Set(årsliste)];
};
