import { useEffect, useState } from 'react';
import { useForm, type UseFormGetValues, useWatch } from 'react-hook-form';
import { FormattedMessage, type IntlShape, useIntl } from 'react-intl';

import { TrashIcon } from '@navikt/aksel-icons';
import { Button, HStack, Radio, VStack } from '@navikt/ds-react';
import { RhfCheckbox, RhfDatepicker, RhfForm, RhfRadioGroup, RhfSelect } from '@navikt/ft-form-hooks';
import { hasValidDate, required } from '@navikt/ft-form-validators';
import { LabeledValue, OkAvbrytModal } from '@navikt/ft-ui-komponenter';
import dayjs from 'dayjs';

import type {
  AlleKodeverk,
  ArbeidsgiverOpplysningerPerId,
  Fagsak,
  FaktaArbeidsforhold,
  FaktaUttakPeriode,
  UttakArbeidType,
} from '@navikt/fp-types';
import { sortKodeverkByNavn } from '@navikt/fp-utils';

import { type KontrollerFaktaPeriodeMedApMarkering } from '../typer/kontrollerFaktaPeriodeMedApMarkering';
import {
  type FormValues as FormValuesGraderingOgSamtidigUttak,
  GraderingOgSamtidigUttakPanel,
} from './GraderingOgSamtidigUttakPanel';

type FormValues = FormValuesGraderingOgSamtidigUttak & {
  arsakstype: Årsakstype;
};

export enum Årsakstype {
  UTTAK = 'UTTAK',
  OVERFØRING = 'OVERFØRING',
  UTSETTELSE = 'UTSETTELSE',
  OPPHOLD = 'OPPHOLD',
}

const ÅRSAKSTYPE_TEKST_KODER = {
  [Årsakstype.UTTAK]: 'UttakFaktaDetailForm.Uttak',
  [Årsakstype.OVERFØRING]: 'UttakFaktaDetailForm.Overføring',
  [Årsakstype.UTSETTELSE]: 'UttakFaktaDetailForm.Utsettelse',
  [Årsakstype.OPPHOLD]: 'UttakFaktaDetailForm.Opphold',
} as const;

export const utledÅrsakstype = (valgtPeriode: KontrollerFaktaPeriodeMedApMarkering): Årsakstype => {
  if (valgtPeriode.utsettelseÅrsak) {
    return Årsakstype.UTSETTELSE;
  }
  if (valgtPeriode.overføringÅrsak) {
    return Årsakstype.OVERFØRING;
  }
  if (valgtPeriode.oppholdÅrsak) {
    return Årsakstype.OPPHOLD;
  }
  return Årsakstype.UTTAK;
};

const OVERFØRINGSÅRSAKER_MED_GRADERING = new Set<FaktaUttakPeriode['overføringÅrsak']>([
  'SYKDOM_ANNEN_FORELDER',
  'INSTITUSJONSOPPHOLD_ANNEN_FORELDER',
]);

const kanHaGradering = (årsakstype: Årsakstype, overføringÅrsak?: FaktaUttakPeriode['overføringÅrsak']): boolean =>
  årsakstype === Årsakstype.UTTAK ||
  (årsakstype === Årsakstype.OVERFØRING && OVERFØRINGSÅRSAKER_MED_GRADERING.has(overføringÅrsak));

const skalViseMorsAktivitet = (fagsak: Fagsak, årsakstype: Årsakstype, stønadskonto?: string): boolean =>
  fagsak.relasjonsRolleType !== 'MORA' &&
  ((årsakstype === Årsakstype.UTTAK && (stønadskonto === 'FELLESPERIODE' || stønadskonto === 'FORELDREPENGER')) ||
    årsakstype === Årsakstype.UTSETTELSE);

const validerTomEtterFom = (intl: IntlShape, getValues: UseFormGetValues<FormValues>) => (tom?: string) =>
  dayjs(tom).isBefore(getValues('fom')) ? intl.formatMessage({ id: 'UttakFaktaDetailForm.TomForFom' }) : null;

interface Props {
  fagsak: Fagsak;
  valgtPeriode?: KontrollerFaktaPeriodeMedApMarkering;
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
  faktaArbeidsforhold?: FaktaArbeidsforhold[];
  slettPeriode?: () => void;
  avbrytEditering: () => void;
  readOnly: boolean;
  oppdaterPeriode: (uttaksperiode: FaktaUttakPeriode) => void;
  alleKodeverk: AlleKodeverk;
  defaultMonth?: Date;
}

export const UttakFaktaDetailForm = ({
  fagsak,
  valgtPeriode,
  arbeidsgiverOpplysningerPerId,
  faktaArbeidsforhold,
  slettPeriode,
  avbrytEditering,
  oppdaterPeriode,
  readOnly,
  alleKodeverk,
  defaultMonth,
}: Props) => {
  const intl = useIntl();

  const defaultValues = valgtPeriode ? buildInitialValues(valgtPeriode, arbeidsgiverOpplysningerPerId) : undefined;

  const formMethods = useForm<FormValues>({
    defaultValues,
  });

  const [visSletteDialog, setVisSletteDialog] = useState(false);
  const slettUttaksperiode = () => {
    setVisSletteDialog(false);
    if (slettPeriode) {
      slettPeriode();
    }
  };

  const sorterteUttakPeriodeTyper = alleKodeverk['UttakPeriodeType'].toSorted(sortKodeverkByNavn);
  const sorterteOverføringÅrsaker = alleKodeverk['OverføringÅrsak'].toSorted(sortKodeverkByNavn);
  const sorterteUtsettelseÅrsaker = alleKodeverk['UtsettelseÅrsak'].toSorted(sortKodeverkByNavn);
  const sorterteOppholdÅrsaker = alleKodeverk['OppholdÅrsak'].toSorted(sortKodeverkByNavn);
  const sorterteMorsAktiviteter = alleKodeverk['MorsAktivitet'].toSorted(sortKodeverkByNavn);

  const årsakstype = useWatch({ control: formMethods.control, name: 'arsakstype' });
  const flerbarnsdager = useWatch({ control: formMethods.control, name: 'flerbarnsdager' });
  const stønadskonto = useWatch({ control: formMethods.control, name: 'uttakPeriodeType' });
  const begrunnelse = useWatch({ control: formMethods.control, name: 'begrunnelse' });
  const overføringÅrsak = useWatch({ control: formMethods.control, name: 'overføringÅrsak' });

  useEffect(() => {
    if (defaultValues?.arsakstype !== årsakstype) {
      formMethods.unregister('uttakPeriodeType');
      formMethods.unregister('overføringÅrsak');
      formMethods.unregister('oppholdÅrsak');
      formMethods.unregister('utsettelseÅrsak');
      formMethods.unregister('arbeidstidsprosent');
      formMethods.unregister('utsettelseÅrsak');
      formMethods.unregister('arbeidsgiverId');
      formMethods.unregister('harGradering');
      formMethods.unregister('samtidigUttaksprosent');
      formMethods.unregister('harSamtidigUttaksprosent');
      formMethods.unregister('morsAktivitet');
      formMethods.unregister('flerbarnsdager');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- skal kun avregistrere felt når årsakstype endrar seg; formMethods er stabil
  }, [årsakstype]);

  const onSubmit = (values: FormValues) => oppdaterPeriode(transformValues(values, fagsak));

  const visMorsAktivitet = skalViseMorsAktivitet(fagsak, årsakstype, stønadskonto);

  return (
    <>
      {visSletteDialog && (
        <OkAvbrytModal
          text={intl.formatMessage({ id: 'UttakFaktaDetailForm.VilDuSlette' })}
          submit={slettUttaksperiode}
          cancel={() => setVisSletteDialog(false)}
          showModal
        />
      )}
      <RhfForm formMethods={formMethods} onSubmit={onSubmit}>
        <VStack gap="space-16">
          <HStack gap="space-8" align="end">
            <RhfDatepicker
              name="fom"
              control={formMethods.control}
              label={<FormattedMessage id="UttakFaktaDetailForm.Fom" />}
              validate={[required, hasValidDate]}
              readOnly={readOnly}
              defaultMonth={defaultMonth}
            />
            <RhfDatepicker
              name="tom"
              control={formMethods.control}
              label={<FormattedMessage id="UttakFaktaDetailForm.Tom" />}
              validate={[required, hasValidDate, validerTomEtterFom(intl, formMethods.getValues)]}
              readOnly={readOnly}
              defaultMonth={defaultMonth}
            />
            {slettPeriode && !readOnly && (
              <Button
                size="small"
                variant="tertiary"
                type="button"
                icon={<TrashIcon />}
                onClick={() => setVisSletteDialog(true)}
              >
                <FormattedMessage id="UttakFaktaDetailForm.Slett" />
              </Button>
            )}
          </HStack>
          <HStack gap="space-8">
            {readOnly && (
              <LabeledValue
                size="small"
                label={<FormattedMessage id="UttakFaktaDetailForm.Periodetype" />}
                value={<FormattedMessage id={ÅRSAKSTYPE_TEKST_KODER[årsakstype]} />}
              />
            )}
            {!readOnly && (
              <RhfRadioGroup
                name="arsakstype"
                control={formMethods.control}
                legend={<FormattedMessage id="UttakFaktaDetailForm.Periodetype" />}
                validate={[required]}
                readOnly={readOnly}
              >
                <HStack gap="space-16">
                  {Object.values(Årsakstype).map(type => (
                    <Radio key={type} value={type} size="small">
                      <FormattedMessage id={ÅRSAKSTYPE_TEKST_KODER[type]} />
                    </Radio>
                  ))}
                </HStack>
              </RhfRadioGroup>
            )}
          </HStack>
          {(årsakstype === Årsakstype.UTTAK || årsakstype === Årsakstype.OVERFØRING) && (
            <RhfSelect
              name="uttakPeriodeType"
              control={formMethods.control}
              label={<FormattedMessage id="UttakFaktaDetailForm.Stonadskonto" />}
              validate={[required]}
              className="self-start"
              selectValues={sorterteUttakPeriodeTyper.map(vt => (
                <option key={vt.kode} value={vt.kode}>
                  {vt.navn}
                </option>
              ))}
              readOnly={readOnly}
            />
          )}
          {årsakstype !== Årsakstype.UTTAK && (
            <HStack gap="space-16">
              {årsakstype === Årsakstype.UTSETTELSE && (
                <RhfSelect
                  name="utsettelseÅrsak"
                  control={formMethods.control}
                  label={<FormattedMessage id="UttakFaktaDetailForm.Årsak" />}
                  validate={[required]}
                  className="self-start"
                  selectValues={sorterteUtsettelseÅrsaker.map(vt => (
                    <option key={vt.kode} value={vt.kode}>
                      {vt.navn}
                    </option>
                  ))}
                  readOnly={readOnly}
                />
              )}
              {årsakstype === Årsakstype.OVERFØRING && (
                <RhfSelect
                  name="overføringÅrsak"
                  control={formMethods.control}
                  label={<FormattedMessage id="UttakFaktaDetailForm.Årsak" />}
                  validate={[required]}
                  className="self-start"
                  selectValues={sorterteOverføringÅrsaker.map(vt => (
                    <option key={vt.kode} value={vt.kode}>
                      {vt.navn}
                    </option>
                  ))}
                  readOnly={readOnly}
                />
              )}
              {årsakstype === Årsakstype.OPPHOLD && (
                <RhfSelect
                  name="oppholdÅrsak"
                  control={formMethods.control}
                  label={<FormattedMessage id="UttakFaktaDetailForm.Årsak" />}
                  validate={[required]}
                  className="self-start"
                  selectValues={sorterteOppholdÅrsaker.map(vt => (
                    <option key={vt.kode} value={vt.kode}>
                      {vt.navn}
                    </option>
                  ))}
                  readOnly={readOnly}
                />
              )}
            </HStack>
          )}
          {kanHaGradering(årsakstype, overføringÅrsak) && (
            <GraderingOgSamtidigUttakPanel
              valgtPeriode={valgtPeriode}
              arbeidsgiverOpplysningerPerId={arbeidsgiverOpplysningerPerId}
              faktaArbeidsforhold={faktaArbeidsforhold}
              readOnly={readOnly}
              alleKodeverk={alleKodeverk}
              visSamtidigUttak={årsakstype === Årsakstype.UTTAK}
            />
          )}
          {visMorsAktivitet && (
            <RhfSelect
              name="morsAktivitet"
              control={formMethods.control}
              label={<FormattedMessage id="UttakFaktaDetailForm.MorsAktivitet" />}
              className="self-start"
              selectValues={sorterteMorsAktiviteter.map(vt => (
                <option key={vt.kode} value={vt.kode}>
                  {vt.navn}
                </option>
              ))}
              readOnly={readOnly}
            />
          )}
          {årsakstype === Årsakstype.UTTAK && (
            <>
              {readOnly && (
                <LabeledValue
                  size="small"
                  label={<FormattedMessage id="UttakFaktaDetailForm.HarFlerbarnsdager" />}
                  value={
                    <FormattedMessage
                      id={flerbarnsdager === true ? 'UttakFaktaDetailForm.Ja' : 'UttakFaktaDetailForm.Nei'}
                    />
                  }
                />
              )}
              {!readOnly && (
                <RhfCheckbox
                  name="flerbarnsdager"
                  control={formMethods.control}
                  label={<FormattedMessage id="UttakFaktaDetailForm.Flerbarnsdager" />}
                />
              )}
            </>
          )}
          {begrunnelse && (
            <LabeledValue
              size="small"
              label={<FormattedMessage id="UttakFaktaDetailForm.Begrunnelse" />}
              value={begrunnelse}
            />
          )}
          {!readOnly && (
            <HStack gap="space-8">
              <Button
                size="small"
                variant="secondary"
                loading={false}
                disabled={!formMethods.formState.isDirty || readOnly}
              >
                <FormattedMessage id="UttakFaktaDetailForm.Oppdater" />
              </Button>
              <Button size="small" variant="tertiary" onClick={avbrytEditering} disabled={readOnly} type="button">
                <FormattedMessage id="UttakFaktaDetailForm.Avbryt" />
              </Button>
            </HStack>
          )}
        </VStack>
      </RhfForm>
    </>
  );
};

const buildInitialValues = (
  valgtPeriode: KontrollerFaktaPeriodeMedApMarkering,
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId,
): FormValues => {
  const arsakstype = utledÅrsakstype(valgtPeriode);

  const aRef =
    valgtPeriode.arbeidsforhold?.arbeidsgiverReferanse === 'undefined'
      ? undefined
      : valgtPeriode.arbeidsforhold?.arbeidsgiverReferanse;
  const aOpplysninger = aRef ? arbeidsgiverOpplysningerPerId[aRef] : undefined;

  let arbeidsgiverId;

  if ((!!aRef && aOpplysninger) || (valgtPeriode.arbeidsforhold && !aRef)) {
    arbeidsgiverId = `${valgtPeriode.arbeidsforhold?.arbeidsgiverReferanse}-${valgtPeriode.arbeidsforhold?.arbeidType}`;
  }

  return {
    ...valgtPeriode,
    arsakstype,
    arbeidsgiverId,
    harGradering: !!valgtPeriode.arbeidstidsprosent,
    harSamtidigUttaksprosent: !!valgtPeriode.samtidigUttaksprosent,
  };
};

const transformValues = (values: FormValues, fagsak: Fagsak): FaktaUttakPeriode => {
  const { arsakstype } = values;
  const erUttak = arsakstype === Årsakstype.UTTAK;
  const harStønadskonto = erUttak || arsakstype === Årsakstype.OVERFØRING;
  const harGradering = kanHaGradering(arsakstype, values.overføringÅrsak);

  return {
    fom: values.fom,
    tom: values.tom,
    begrunnelse: values.begrunnelse,
    periodeKilde: 'SAKSBEHANDLER',
    uttakPeriodeType: harStønadskonto ? values.uttakPeriodeType : undefined,
    overføringÅrsak: arsakstype === Årsakstype.OVERFØRING ? values.overføringÅrsak : undefined,
    utsettelseÅrsak: arsakstype === Årsakstype.UTSETTELSE ? values.utsettelseÅrsak : undefined,
    oppholdÅrsak: arsakstype === Årsakstype.OPPHOLD ? values.oppholdÅrsak : undefined,
    morsAktivitet: skalViseMorsAktivitet(fagsak, arsakstype, values.uttakPeriodeType) ? values.morsAktivitet : undefined,
    flerbarnsdager: erUttak ? values.flerbarnsdager : undefined,
    arbeidsforhold:
      harGradering && values.arbeidsgiverId
        ? {
            arbeidsgiverReferanse:
              values.arbeidsgiverId.split('-', 1)[0] === 'undefined'
                ? undefined
                : values.arbeidsgiverId.split('-', 1)[0],
            arbeidType: values.arbeidsgiverId.split('-', 2)[1] as UttakArbeidType,
          }
        : undefined,
    arbeidstidsprosent: harGradering ? parseOptionalNumber(values.arbeidstidsprosent) : undefined,
    samtidigUttaksprosent: erUttak ? parseOptionalNumber(values.samtidigUttaksprosent) : undefined,
  };
};

const parseOptionalNumber = (value?: number | string) =>
  value === undefined || value === '' ? undefined : Number.parseFloat(String(value));
