import { Table } from '@navikt/ds-react';
import { BeløpLabel } from '@navikt/ft-ui-komponenter';
import { dateFormat } from '@navikt/ft-utils';

import type { AlleKodeverk, ArbeidsgiverOpplysningerPerId, FeriepengegrunnlagAndel } from '@navikt/fp-types';

interface Props {
  alleAndeler: FeriepengegrunnlagAndel[];
  opptjeningsår: number;
  alleKodeverk: AlleKodeverk;
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
}

export const FeriepengerPrÅr = ({ alleAndeler, opptjeningsår, alleKodeverk, arbeidsgiverOpplysningerPerId }: Props) => {
  if (alleAndeler.length === 0) {
    return null;
  }

  const alleAndelerForÅret = finnAlleAndelerForOpptjeningsår(alleAndeler, opptjeningsår);
  const andelerPrId = lagAndelerPrIdMap(alleAndelerForÅret, arbeidsgiverOpplysningerPerId, alleKodeverk);

  return (
    <Table.Body>
      {andelerPrId.map((andel, index) => (
        <Table.Row key={andel.identifikator} shadeOnHover={false}>
          {index === 0 && (
            <Table.HeaderCell scope="rowgroup" rowSpan={andelerPrId.length} textSize="small">
              {opptjeningsår}
            </Table.HeaderCell>
          )}
          <Table.DataCell textSize="small">{andel.visningsnavn}</Table.DataCell>
          <Table.DataCell textSize="small" align="right">
            <BeløpLabel beløp={andel.utbetaltIRefusjon} kr />
          </Table.DataCell>
          <Table.DataCell textSize="small" align="right">
            <BeløpLabel beløp={andel.utbetaltTilSøker} kr />
          </Table.DataCell>
        </Table.Row>
      ))}
    </Table.Body>
  );
};

const finnAlleAndelerForOpptjeningsår = (
  andeler: FeriepengegrunnlagAndel[],
  opptjeningsår: number,
): FeriepengegrunnlagAndel[] => andeler.filter(andel => andel.opptjeningsår === opptjeningsår);

const lagIdentifikator = (andel: FeriepengegrunnlagAndel): string => andel.aktivitetStatus + andel.arbeidsgiverId;

const lagVisningsnavn = (
  ferieAndel: FeriepengegrunnlagAndel,
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId,
  alleKodeverk: AlleKodeverk,
) => {
  const agOpplysning = ferieAndel.arbeidsgiverId ? arbeidsgiverOpplysningerPerId[ferieAndel.arbeidsgiverId] : undefined;
  if (agOpplysning) {
    if (agOpplysning.erPrivatPerson) {
      return `${agOpplysning.navn} (${dateFormat(agOpplysning.fødselsdato)})`;
    }
    return agOpplysning.identifikator ? `${agOpplysning.navn} (${agOpplysning.identifikator})` : agOpplysning.navn;
  }
  return alleKodeverk['AktivitetStatus'].find(({ kode }) => kode === ferieAndel.aktivitetStatus)?.navn ?? '';
};

type AndelerPrId = {
  identifikator: string;
  visningsnavn: string;
  utbetaltTilSøker: number;
  utbetaltIRefusjon: number;
};

const lagAndelPrId = (
  ferieAndel: FeriepengegrunnlagAndel,
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId,
  alleKodeverk: AlleKodeverk,
): AndelerPrId => ({
  identifikator: lagIdentifikator(ferieAndel),
  visningsnavn: lagVisningsnavn(ferieAndel, arbeidsgiverOpplysningerPerId, alleKodeverk),
  utbetaltTilSøker: ferieAndel.erBrukerMottaker ? ferieAndel.årsbeløp : 0,
  utbetaltIRefusjon: ferieAndel.erBrukerMottaker ? 0 : ferieAndel.årsbeløp,
});

const lagAndelerPrIdMap = (
  andeler: FeriepengegrunnlagAndel[],
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId,
  alleKodeverk: AlleKodeverk,
): AndelerPrId[] => {
  const listeMedAndelerPrId = new Array<AndelerPrId>();
  for (const ferieAndel of andeler) {
    const andelTilSøker = ferieAndel.erBrukerMottaker ? ferieAndel.årsbeløp : 0;
    const andelTilRefusjon = ferieAndel.erBrukerMottaker ? 0 : ferieAndel.årsbeløp;
    const id = lagIdentifikator(ferieAndel);
    const eksisterendeAndelPrId = listeMedAndelerPrId.find(andel => andel.identifikator === id);
    if (eksisterendeAndelPrId) {
      eksisterendeAndelPrId.utbetaltTilSøker += andelTilSøker;
      eksisterendeAndelPrId.utbetaltIRefusjon += andelTilRefusjon;
    } else {
      listeMedAndelerPrId.push(lagAndelPrId(ferieAndel, arbeidsgiverOpplysningerPerId, alleKodeverk));
    }
  }
  return listeMedAndelerPrId;
};
