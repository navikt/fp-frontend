import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { FormattedMessage } from 'react-intl';

import { Button, HStack, Radio, VStack } from '@navikt/ds-react';
import { RhfForm, RhfRadioGroup, RhfTextarea } from '@navikt/ft-form-hooks';
import { hasValidText, maxLength, minLength, required } from '@navikt/ft-form-validators';
import { LabeledValue, PeriodLabel } from '@navikt/ft-ui-komponenter';
import { BTag, findDifferenceInMonthsAndDays } from '@navikt/ft-utils';

import type {
  ArbeidsgiverOpplysningerPerId,
  FerdiglignetNæring,
  KodeverkMedNavn,
  Opptjening,
  OpptjeningAktivitet,
} from '@navikt/fp-types';
import { Periodedetaljer } from '@navikt/fp-ui-komponenter';

import { finnOpptjeningFom, finnOpptjeningTom } from '../../utils/opptjeningDatoUtil';
import { ValgtAktivitetSubForm } from './ValgtAktivitetSubForm';

const minLength3 = minLength(3);
const maxLength1500 = maxLength(1500);

const skalIkkeKunneEditere = (
  hasAksjonspunkt: boolean,
  erGodkjent: boolean | undefined,
  erEndret: boolean,
): boolean => {
  if (!hasAksjonspunkt) {
    return true;
  }
  return !!erGodkjent && !erEndret;
};

const finnMånederOgDager = (opptjeningFom: string, opptjeningTom: string): ReactElement => {
  const differanse = findDifferenceInMonthsAndDays(opptjeningFom, opptjeningTom);
  if (!differanse) {
    return <span />;
  }
  return differanse.months >= 1 ? (
    <FormattedMessage id="ActivityPanel.MonthsAndDays" values={{ months: differanse.months, days: differanse.days }} />
  ) : (
    <FormattedMessage id="ActivityPanel.Days" values={{ days: differanse.days }} />
  );
};

const finnBegrunnelseLabel = (
  erGodkjent: boolean | undefined,
  erEndret: boolean,
  readOnly: boolean,
  hasAksjonspunkt: boolean,
) =>
  readOnly || skalIkkeKunneEditere(hasAksjonspunkt, erGodkjent, erEndret)
    ? 'ActivityPanel.Begrunnelse'
    : 'ActivityPanel.BegrunnEndringene';

export type FormValues = {
  erGodkjent: boolean | undefined;
  begrunnelse: string;
};

interface Props {
  valgtOpptjeningAktivitet: OpptjeningAktivitet;
  valgteFormValues: FormValues;
  readOnly: boolean;
  oppdaterAktivitet: (values: FormValues) => void;
  velgNestePeriode: () => void;
  velgForrigePeriode: () => void;
  harAksjonspunkt: boolean;
  opptjeningAktivitetTyper: KodeverkMedNavn<'OpptjeningAktivitetType'>[];
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
  ferdiglignetNæring: FerdiglignetNæring[];
  fastsattOpptjening?: Opptjening['fastsattOpptjening'];
  lukkPeriode: () => void;
}

/**
 * ValgtAktivitetForm
 *
 * Viser informasjon om valgt aktivitet
 */
export const ValgtAktivitetForm = ({
  readOnly,
  opptjeningAktivitetTyper,
  velgNestePeriode,
  velgForrigePeriode,
  harAksjonspunkt,
  arbeidsgiverOpplysningerPerId,
  valgtOpptjeningAktivitet,
  ferdiglignetNæring,
  oppdaterAktivitet,
  valgteFormValues,
  fastsattOpptjening,
  lukkPeriode,
}: Props) => {
  const formMethods = useForm<FormValues>({
    defaultValues: valgteFormValues,
  });

  const { arbeidsgiverReferanse, erGodkjent, erEndret, aktivitetType, stillingsandel, naringRegistreringsdato } =
    valgtOpptjeningAktivitet;

  const opptjeningFom = finnOpptjeningFom(
    valgtOpptjeningAktivitet.opptjeningFom,
    fastsattOpptjening?.opptjeningFom,
    fastsattOpptjening?.opptjeningTom,
  );
  const opptjeningTom = finnOpptjeningTom(
    valgtOpptjeningAktivitet.opptjeningTom,
    fastsattOpptjening?.opptjeningFom,
    fastsattOpptjening?.opptjeningTom,
  );

  return (
    <RhfForm formMethods={formMethods} onSubmit={(values: FormValues) => oppdaterAktivitet(values)}>
      <Periodedetaljer
        overskrift={<FormattedMessage id="ActivityPanel.Details" />}
        velgForrigePeriode={velgForrigePeriode}
        velgNestePeriode={velgNestePeriode}
        lukkPeriode={lukkPeriode}
      >
        <VStack gap="space-24">
          <HStack gap="space-32">
            <LabeledValue
              size="small"
              label={<FormattedMessage id="ActivityPanel.Period" />}
              value={
                opptjeningFom && opptjeningTom ? (
                  <>
                    <PeriodLabel dateStringFom={opptjeningFom} dateStringTom={opptjeningTom} />{' '}
                    {finnMånederOgDager(opptjeningFom, opptjeningTom)}
                  </>
                ) : (
                  '-'
                )
              }
            />
            <LabeledValue
              size="small"
              label={<FormattedMessage id="ActivityPanel.Activity" />}
              value={opptjeningAktivitetTyper.find(oat => oat.kode === aktivitetType)?.navn ?? ''}
            />
          </HStack>
          <ValgtAktivitetSubForm
            valgtAktivitetstype={aktivitetType}
            arbeidsgiverReferanse={arbeidsgiverReferanse}
            arbeidsgiverOpplysningerPerId={arbeidsgiverOpplysningerPerId}
            stillingsandel={stillingsandel}
            naringRegistreringsdato={naringRegistreringsdato}
            ferdiglignetNæring={ferdiglignetNæring}
          />
          {!skalIkkeKunneEditere(harAksjonspunkt, erGodkjent, erEndret) && (
            <RhfRadioGroup
              name="erGodkjent"
              control={formMethods.control}
              legend={<FormattedMessage id="ActivityPanel.ErAktivitetenGodkjent" />}
              validate={[required]}
              readOnly={readOnly}
              isEdited={erEndret}
            >
              <Radio value={true} size="small">
                <FormattedMessage id="ActivityPanel.Godkjent" />
              </Radio>
              <Radio value={false} size="small">
                <FormattedMessage id="ActivityPanel.IkkeGodkjent" values={{ b: BTag }} />
              </Radio>
            </RhfRadioGroup>
          )}
          <RhfTextarea
            name="begrunnelse"
            control={formMethods.control}
            label={<FormattedMessage id={finnBegrunnelseLabel(erGodkjent, erEndret, readOnly, harAksjonspunkt)} />}
            validate={[required, minLength3, maxLength1500, hasValidText]}
            maxLength={1500}
            readOnly={readOnly || skalIkkeKunneEditere(harAksjonspunkt, erGodkjent, erEndret)}
          />
          {!skalIkkeKunneEditere(harAksjonspunkt, erGodkjent, erEndret) && (
            <HStack gap="space-16">
              <Button size="small" variant="primary" disabled={!formMethods.formState.isDirty}>
                <FormattedMessage id="ActivityPanel.Oppdater" />
              </Button>
              <Button size="small" variant="secondary" onClick={lukkPeriode} type="button">
                <FormattedMessage id="ActivityPanel.Avbryt" />
              </Button>
            </HStack>
          )}
        </VStack>
      </Periodedetaljer>
    </RhfForm>
  );
};
