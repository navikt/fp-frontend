import { type ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormattedMessage, useIntl } from 'react-intl';

import { BodyShort, Detail, HStack, Label, VStack } from '@navikt/ds-react';
import { RhfCheckbox, RhfNumericField, RhfSelect } from '@navikt/ft-form-hooks';
import { hasValidDecimal, maxValue, notDash, required } from '@navikt/ft-form-validators';
import { calcDaysAndWeeks, dateFormat } from '@navikt/ft-utils';

import type {
  AlleKodeverk,
  ArbeidsgiverOpplysningerPerId,
  KodeverkMedNavn,
  OppholdÅrsakType,
  PeriodeSoker,
} from '@navikt/fp-types';

import { uttakArbeidTypeTekstCodes } from '../../utils/uttakArbeidTypeCodes';
import type { UttakAktivitetType } from './UttakAktivitetType';

import styles from './uttakPeriodeInfo.module.css';
import { LabeledValue, PeriodLabel } from '@navikt/ft-ui-komponenter';

const maxValue100 = maxValue(100);

const OppholdArsakKontoNavn = {
  INGEN: 'Ingen årsak',
  UTTAK_MØDREKVOTE_ANNEN_FORELDER: 'Mødrekvote',
  UTTAK_FEDREKVOTE_ANNEN_FORELDER: 'Fedrekvote',
  UTTAK_FELLESP_ANNEN_FORELDER: 'Fellesperiode',
  UTTAK_FORELDREPENGER_ANNEN_FORELDER: 'Foreldrepenger',
  '-': '-',
};

const periodeStatusClassName = (valgtPeriode: PeriodeSoker, erTilknyttetStortinget: boolean) => {
  if (valgtPeriode.periodeResultatType === 'INNVILGET' && !erTilknyttetStortinget) {
    return styles['greenDetailsPeriod'];
  }
  if (valgtPeriode.periodeResultatType === 'MANUELL_BEHANDLING' || erTilknyttetStortinget) {
    return styles['orangeDetailsPeriod'];
  }
  return styles['redDetailsPeriod'];
};

const periodeIsInnvilget = (valgtPeriode: PeriodeSoker): boolean => valgtPeriode.periodeResultatType === 'INNVILGET';

const gradertArbforhold = (
  valgtPeriode: PeriodeSoker,
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId,
): string | ReactElement => {
  let arbeidsforhold = '';
  if (valgtPeriode.gradertAktivitet) {
    const { arbeidsgiverReferanse, uttakArbeidType } = valgtPeriode.gradertAktivitet;

    if (uttakArbeidType && uttakArbeidType !== 'ORDINÆRT_ARBEID') {
      return <FormattedMessage id={uttakArbeidTypeTekstCodes[uttakArbeidType]} />;
    }

    if (arbeidsgiverReferanse && arbeidsgiverOpplysningerPerId[arbeidsgiverReferanse]) {
      const { navn, identifikator } = arbeidsgiverOpplysningerPerId[arbeidsgiverReferanse];
      arbeidsforhold = navn || arbeidsforhold;
      arbeidsforhold = identifikator ? `${arbeidsforhold} (${identifikator})` : arbeidsforhold;
    }
  }
  return arbeidsforhold;
};

const typePeriode = (
  valgtPeriode: PeriodeSoker,
  alleKodeverk: AlleKodeverk,
  kontoIkkeSatt?: boolean,
): ReactElement | string => {
  if (valgtPeriode.utsettelseType === '-' && !kontoIkkeSatt) {
    return <FormattedMessage id="UttakActivity.Uttak" />;
  }
  if (valgtPeriode.utsettelseType !== '-') {
    return (
      <FormattedMessage
        id="UttakActivity.Utsettelse"
        values={{
          utsettelseType: alleKodeverk['UttakUtsettelseType'].find(k => k.kode === valgtPeriode.utsettelseType)?.navn,
        }}
      />
    );
  }
  if (kontoIkkeSatt) {
    return <FormattedMessage id="UttakActivity.IngenKonto" />;
  }
  return '';
};

const isInnvilgetText = (valgtPeriode: PeriodeSoker, alleKodeverk: AlleKodeverk): ReactElement => {
  if (periodeIsInnvilget(valgtPeriode)) {
    return (
      <FormattedMessage
        id="UttakActivity.InnvilgelseAarsak"
        values={{
          innvilgelseAarsak: alleKodeverk['PeriodeResultatÅrsak'].find(
            k => k.kode === valgtPeriode.periodeResultatÅrsak,
          )?.navn,
          b: chunks => <b>{chunks}</b>,
        }}
      />
    );
  }
  return (
    <FormattedMessage
      id="UttakActivity.IkkeOppfyltAarsak"
      values={{
        avslagAarsak: alleKodeverk['PeriodeResultatÅrsak'].find(k => k.kode === valgtPeriode.periodeResultatÅrsak)
          ?.navn,
        b: chunks => <b>{chunks}</b>,
      }}
    />
  );
};

const stonadskonto = (valgtPeriode: PeriodeSoker, alleKodeverk: AlleKodeverk, kontoIkkeSatt?: boolean): string => {
  let returnText = '';
  if (!kontoIkkeSatt) {
    returnText =
      alleKodeverk['StønadskontoType'].find(k => k.kode === valgtPeriode.aktiviteter[0]?.stønadskontoType)?.navn ?? '';
  }
  return returnText;
};

const gyldigeÅrsaker = new Set<OppholdÅrsakType>([
  'UTTAK_MØDREKVOTE_ANNEN_FORELDER',
  'UTTAK_FEDREKVOTE_ANNEN_FORELDER',
  'UTTAK_FELLESP_ANNEN_FORELDER',
  'UTTAK_FORELDREPENGER_ANNEN_FORELDER',
]);

const mapPeriodeTyper = (typer: KodeverkMedNavn<'OppholdÅrsak'>[]): ReactElement[] =>
  typer
    .filter(({ kode }) => gyldigeÅrsaker.has(kode))
    .map(({ kode }) => (
      <option value={kode} key={kode}>
        {OppholdArsakKontoNavn[kode]}
      </option>
    ));

const visGraderingIkkeInnvilget = (
  valgtPeriode: PeriodeSoker,
  readOnly: boolean,
  graderingInnvilget?: boolean,
): boolean =>
  valgtPeriode.periodeResultatType === 'INNVILGET' &&
  !!valgtPeriode.gradertAktivitet &&
  graderingInnvilget === false &&
  readOnly;

interface Props {
  valgtPeriode: PeriodeSoker;
  isReadOnly: boolean;
  harSoktOmFlerbarnsdager: boolean;
  graderingInnvilget?: boolean;
  erSamtidigUttak?: boolean;
  alleKodeverk: AlleKodeverk;
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
  erTilknyttetStortinget: boolean;
  erOppfylt?: boolean;
  valgtInnvilgelsesÅrsak?: string;
}

export const UttakPeriodeInfo = ({
  valgtPeriode,
  isReadOnly,
  graderingInnvilget,
  erSamtidigUttak,
  harSoktOmFlerbarnsdager,
  alleKodeverk,
  arbeidsgiverOpplysningerPerId,
  erTilknyttetStortinget,
  erOppfylt,
  valgtInnvilgelsesÅrsak,
}: Props) => {
  const intl = useIntl();

  const { control } = useFormContext<UttakAktivitetType>();

  const oppholdArsakTyper = alleKodeverk['OppholdÅrsak'];

  const kontoIkkeSatt = !valgtPeriode.periodeType && valgtPeriode.aktiviteter[0]?.stønadskontoType === '-';

  return (
    <VStack gap="space-16" className={periodeStatusClassName(valgtPeriode, erTilknyttetStortinget)}>
      {valgtPeriode.oppholdÅrsak === '-' && (
        <HStack justify="space-between">
          <div>
            <Label>{typePeriode(valgtPeriode, alleKodeverk, kontoIkkeSatt)}</Label>
            <BodyShort>{stonadskonto(valgtPeriode, alleKodeverk, kontoIkkeSatt)}</BodyShort>
          </div>
          <div>{isReadOnly && isInnvilgetText(valgtPeriode, alleKodeverk)}</div>
          <div>
            {harSoktOmFlerbarnsdager && (
              <RhfCheckbox
                name="flerbarnsdager"
                control={control}
                size="medium"
                label={intl.formatMessage({ id: 'UttakActivity.Flerbarnsdager' })}
                readOnly={isReadOnly}
              />
            )}
            <RhfCheckbox
              key="samtidigUttak"
              name="samtidigUttak"
              control={control}
              size="medium"
              label={intl.formatMessage({ id: 'UttakActivity.SamtidigUttak' })}
              readOnly={isReadOnly}
              validate={[
                samtidigUttak =>
                  erOppfylt && !samtidigUttak && valgtInnvilgelsesÅrsak === '2038'
                    ? intl.formatMessage({ id: 'ValidationMessage.SamtidigUttakErObligatorisk' })
                    : null,
              ]}
            />
            {erSamtidigUttak && (
              <HStack gap="space-8">
                <RhfNumericField
                  name="samtidigUttaksprosent"
                  control={control}
                  size="medium"
                  htmlSize={6}
                  readOnly={isReadOnly}
                  label={<FormattedMessage id="UttakInfo.SamtidigUttaksprosent" />}
                  validate={[required, maxValue100, hasValidDecimal]}
                  forceTwoDecimalDigits
                />
                {!isReadOnly && <div className={styles['suffix']}>%</div>}
              </HStack>
            )}
          </div>
        </HStack>
      )}
      <HStack gap="space-40">
        <HStack gap="space-8">
          <Label as="span">
            <PeriodLabel dateStringFom={valgtPeriode.fom} dateStringTom={valgtPeriode.tom} />
          </Label>
          <BodyShort as="span">({calcDaysAndWeeks(valgtPeriode.fom, valgtPeriode.tom).formattedString})</BodyShort>
        </HStack>

        <div>
          {valgtPeriode.gradertAktivitet && (
            <Detail>
              <FormattedMessage id="UttakActivity.Gradering" />
            </Detail>
          )}
          {valgtPeriode.oppholdÅrsak !== '-' && (
            <div>{calcDaysAndWeeks(valgtPeriode.fom, valgtPeriode.tom).formattedString}</div>
          )}
          {gradertArbforhold(valgtPeriode, arbeidsgiverOpplysningerPerId)}
        </div>
        {visGraderingIkkeInnvilget(valgtPeriode, isReadOnly, graderingInnvilget) && (
          <LabeledValue
            horizontal
            size="medium"
            label={<FormattedMessage id="UttakActivity.GraderingIkkeOppfylt" />}
            value={
              alleKodeverk['GraderingAvslagÅrsak'].find(k => k.kode === valgtPeriode.graderingAvslagÅrsak)?.navn ?? ''
            }
          />
        )}
      </HStack>
      {valgtPeriode.oppholdÅrsak !== '-' && (
        <VStack gap="space-8">
          <RhfSelect
            name="oppholdÅrsak"
            control={control}
            selectValues={mapPeriodeTyper(oppholdArsakTyper)}
            label={<FormattedMessage id="UttakInfo.Opphold.AnnenForelder" />}
            className="w-48"
            readOnly={isReadOnly}
            validate={[required, notDash]}
          />
        </VStack>
      )}
      {valgtPeriode.mottattDato && (
        <LabeledValue
          horizontal
          size="medium"
          label={<FormattedMessage id="UttakInfo.MottattDato" />}
          value={dateFormat(valgtPeriode.mottattDato)}
        />
      )}
    </VStack>
  );
};
