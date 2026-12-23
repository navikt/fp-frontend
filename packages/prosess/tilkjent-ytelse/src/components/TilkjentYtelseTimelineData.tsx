import { type ReactElement } from 'react';
import { FormattedMessage } from 'react-intl';

import { BodyShort, Box, HStack, Label, Table, VStack } from '@navikt/ds-react';
import { BeløpLabel, DateLabel, LabeledValue, PeriodLabel } from '@navikt/ft-ui-komponenter';
import { calcDaysAndWeeks, formaterArbeidsgiver } from '@navikt/ft-utils';

import type {
  AlleKodeverk,
  ArbeidsgiverOpplysningerPerId,
  BeregningsresultatPeriode,
  BeregningsresultatPeriodeAndel,
  StønadskontoType,
} from '@navikt/fp-types';
import { Periodedetaljer } from '@navikt/fp-ui-komponenter';

// TODO Kva er dette? Kodeverk-navn skal hentast fra databasen!
const UttakPeriodeNavn = {
  MØDREKVOTE: 'Mødrekvote',
  FEDREKVOTE: 'Fedrekvote',
  FELLESPERIODE: 'Fellesperiode',
  FORELDREPENGER_FØR_FØDSEL: 'Foreldrepenger før fødsel',
  FORELDREPENGER: 'Foreldrepenger',
  FLERBARNSDAGER: 'Flerbarnsdager',
  UTEN_AKTIVITETSKRAV: 'Uten aktivitetskrav',
  MINSTERETT_NESTE_STØNADSPERIODE: 'Minsterett neste stønadsperiode',
  MINSTERETT: 'Minsterett',
  '-': '-',
} satisfies Record<StønadskontoType | '-', string>;

const finnUttakPeriodeNavn = (stonadskontoType: string): string => {
  const navnPerKontoType: Record<string, string | undefined> = UttakPeriodeNavn;
  return navnPerKontoType[stonadskontoType] ?? stonadskontoType;
};

interface Props {
  valgtBeregningsresultatPeriode: BeregningsresultatPeriode;
  velgNestePeriode: () => void;
  velgForrigePeriode: () => void;
  alleKodeverk: AlleKodeverk;
  erSøknadSvangerskapspenger: boolean;
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
  lukkPeriode: () => void;
}

/**
 * TimeLineData
 *
 * Viser data fra valgt periode i tilkjent ytelse-tidslinjen
 */
export const TilkjentYtelseTimelineData = ({
  valgtBeregningsresultatPeriode,
  velgNestePeriode,
  velgForrigePeriode,
  alleKodeverk,
  erSøknadSvangerskapspenger,
  arbeidsgiverOpplysningerPerId,
  lukkPeriode,
}: Props) => {
  const numberOfDaysAndWeeks = calcDaysAndWeeks(valgtBeregningsresultatPeriode.fom, valgtBeregningsresultatPeriode.tom);

  return (
    <Periodedetaljer
      overskrift={<FormattedMessage id="TilkjentYtelse.PeriodeData.Detaljer" />}
      velgForrigePeriode={velgForrigePeriode}
      velgNestePeriode={velgNestePeriode}
      lukkPeriode={lukkPeriode}
    >
      <Box background="success-moderate" padding="space-16" width="370px">
        <VStack gap="space-8">
          <HStack gap="space-8">
            <Label as="span" size="small">
              <PeriodLabel
                dateStringFom={valgtBeregningsresultatPeriode.fom}
                dateStringTom={valgtBeregningsresultatPeriode.tom}
              />
            </Label>
            <BodyShort as="span" size="small">
              ({numberOfDaysAndWeeks.formattedString})
            </BodyShort>
          </HStack>
          <LabeledValue
            horizontal
            label={<FormattedMessage id="TilkjentYtelse.PeriodeData.Dagsats" />}
            value={<BeløpLabel beløp={valgtBeregningsresultatPeriode.dagsats} kr />}
          />
        </VStack>
      </Box>
      {valgtBeregningsresultatPeriode.andeler && valgtBeregningsresultatPeriode.andeler.length > 0 && (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell scope="col" textSize="small">
                <FormattedMessage id="TilkjentYtelse.PeriodeData.Andel" />
              </Table.HeaderCell>
              {!erSøknadSvangerskapspenger && (
                <>
                  <Table.HeaderCell scope="col" textSize="small">
                    <FormattedMessage id="TilkjentYtelse.PeriodeData.KontoType" />
                  </Table.HeaderCell>
                  <Table.HeaderCell scope="col" textSize="small">
                    <FormattedMessage id="TilkjentYtelse.PeriodeData.Gradering" />
                  </Table.HeaderCell>
                </>
              )}
              <Table.HeaderCell scope="col" textSize="small">
                <FormattedMessage id="TilkjentYtelse.PeriodeData.Utbetalingsgrad" />
              </Table.HeaderCell>
              <Table.HeaderCell scope="col" textSize="small">
                <FormattedMessage id="TilkjentYtelse.PeriodeData.Refusjon" />
              </Table.HeaderCell>
              <Table.HeaderCell scope="col" textSize="small">
                <FormattedMessage id="TilkjentYtelse.PeriodeData.TilSoker" />
              </Table.HeaderCell>
              <Table.HeaderCell scope="col" textSize="small">
                <FormattedMessage id="TilkjentYtelse.PeriodeData.SisteUtbDato" />
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {valgtBeregningsresultatPeriode.andeler.map((andel, index: number) => (
              <Table.Row key={`index${index + 1}`}>
                <Table.DataCell textSize="small">
                  {findAndelsnavn(andel, alleKodeverk, arbeidsgiverOpplysningerPerId)}
                </Table.DataCell>
                {!erSøknadSvangerskapspenger && (
                  <Table.DataCell textSize="small">{finnUttakPeriodeNavn(andel.uttak.stonadskontoType)}</Table.DataCell>
                )}
                {!erSøknadSvangerskapspenger && <Table.DataCell textSize="small">{getGradering(andel)}</Table.DataCell>}
                <Table.DataCell textSize="small">
                  {andel.utbetalingsgrad ? `${andel.utbetalingsgrad}%` : ''}
                </Table.DataCell>
                <Table.DataCell textSize="small">
                  {andel.aktivitetStatus === 'AT' && andel.refusjon ? <BeløpLabel beløp={andel.refusjon} kr /> : ''}
                </Table.DataCell>
                <Table.DataCell textSize="small">
                  {andel.tilSøker ? <BeløpLabel beløp={andel.tilSøker} kr /> : ''}
                </Table.DataCell>
                <Table.DataCell textSize="small">
                  {andel.sisteUtbetalingsdato ? <DateLabel dateString={andel.sisteUtbetalingsdato} /> : ''}
                </Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
    </Periodedetaljer>
  );
};

const createVisningNavnForUttakArbeidstaker = (
  andel: BeregningsresultatPeriodeAndel,
  alleKodeverk: AlleKodeverk,
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId,
): ReactElement | string => {
  const arbeidsgiverOpplysninger = arbeidsgiverOpplysningerPerId[andel.arbeidsgiverReferanse];
  if (!arbeidsgiverOpplysninger?.navn) {
    const opptjeningAktiviteter = alleKodeverk['OpptjeningAktivitetType'];
    return opptjeningAktiviteter.find(({ kode }) => kode === andel.arbeidsforholdType)?.navn ?? '';
  }
  return formaterArbeidsgiver(arbeidsgiverOpplysninger, andel.eksternArbeidsforholdId);
};

const findAndelsnavn = (
  andel: BeregningsresultatPeriodeAndel,
  alleKodeverk: AlleKodeverk,
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId,
): ReactElement | string => {
  switch (andel.aktivitetStatus) {
    case 'AT': {
      return createVisningNavnForUttakArbeidstaker(andel, alleKodeverk, arbeidsgiverOpplysningerPerId);
    }
    case 'FL': {
      return <FormattedMessage id="TilkjentYtelse.PeriodeData.Frilans" />;
    }
    case 'SN': {
      return <FormattedMessage id="TilkjentYtelse.PeriodeData.SelvstendigNaeringsdrivende" />;
    }
    case 'DP': {
      return <FormattedMessage id="TilkjentYtelse.PeriodeData.Dagpenger" />;
    }
    case 'AAP': {
      return <FormattedMessage id="TilkjentYtelse.PeriodeData.AAP" />;
    }
    case 'MS': {
      return <FormattedMessage id="TilkjentYtelse.PeriodeData.Militaer" />;
    }
    case 'BA': {
      return <FormattedMessage id="TilkjentYtelse.PeriodeData.BrukersAndel" />;
    }

    default: {
      return '';
    }
  }
};

const getGradering = (andel?: BeregningsresultatPeriodeAndel): ReactElement | null => {
  if (andel === undefined) {
    return null;
  }
  const stringId = andel.uttak.gradering ? 'TilkjentYtelse.PeriodeData.Ja' : 'TilkjentYtelse.PeriodeData.Nei';
  return <FormattedMessage id={stringId} />;
};
