import { useState } from 'react';
import { useFormContext, type UseFormGetValues } from 'react-hook-form';
import { FormattedMessage, RawIntlProvider } from 'react-intl';

import { Alert, Heading, HStack, Label, Radio, VStack } from '@navikt/ds-react';
import { RhfDatepicker, RhfRadioGroup, RhfTextField } from '@navikt/ft-form-hooks';
import {
  dateAfterOrEqual,
  dateBeforeOrEqual,
  dateBeforeOrEqualToToday,
  hasValidDate,
  hasValidInteger,
  required,
} from '@navikt/ft-form-validators';
import { BorderBox } from '@navikt/ft-ui-komponenter';
import { createIntl, ISO_DATE_FORMAT } from '@navikt/ft-utils';
import dayjs from 'dayjs';

import {
  maxFodselsdato,
  maxTerminbekreftelseDato,
  maxTermindato,
  minFodselsdato,
  minTerminbekreftelseDato,
  minTermindato,
  terminBekreftelseBeforeTodayOrTermindato,
  terminErRundtFodselsdato,
  validateMaxAntallBarn,
  validateMinAntallBarn,
} from '@navikt/fp-utils';

import messages from '../../i18n/nb_NO.json';

const intl = createIntl(messages);

type FormValues = {
  termindato?: string;
  terminbekreftelseDato?: string;
  antallBarnFraTerminbekreftelse?: number;
  fødselsdato?: string;
  antallBarn?: number;
  erBarnetFødt?: boolean;
};

type TransformFormValues =
  | {
      erBarnetFødt: false;
      termindato?: string;
      terminbekreftelseDato?: string;
      antallBarnFraTerminbekreftelse?: number;
    }
  | {
      erBarnetFødt: true;
      termindato?: string;
      fødselsdato?: string;
      antallBarn?: number;
    };

interface Props {
  readOnly: boolean;
  erForeldrepenger: boolean;
}

const validateTermin = (getValues: UseFormGetValues<FormValues>) => (termindato: string) => {
  const fodselsdato = getValues('fødselsdato');

  return terminErRundtFodselsdato(fodselsdato, termindato);
};

const validerTerminBekreftelse =
  (getValues: UseFormGetValues<{ termindato?: string }>) => (terminbekreftelseDato: string) => {
    const termindato = getValues('termindato');
    const termin = dayjs(termindato, ISO_DATE_FORMAT);
    const bekreftelse = dayjs(terminbekreftelseDato, ISO_DATE_FORMAT);
    if (termindato && termin.isValid() && bekreftelse.isValid() && !bekreftelse.isBefore(termin)) {
      return intl.formatMessage({ id: 'Registrering.TerminOgFodsel.UtstedtDatoForTermindato' });
    }
    return terminBekreftelseBeforeTodayOrTermindato(termindato, terminbekreftelseDato);
  };

export const TerminOgFodselPanel = ({ readOnly, erForeldrepenger }: Props) => {
  const { watch, getValues, control } = useFormContext<FormValues>();

  const [iDag] = useState(() => new Date());

  const erBarnetFødt = watch('erBarnetFødt');

  return (
    <RawIntlProvider value={intl}>
      <BorderBox>
        <VStack gap="space-16">
          <Heading size="small" level="3">
            {intl.formatMessage({ id: 'Registrering.TerminOgFodsel.Tittel' })}
          </Heading>
          <RhfRadioGroup
            name="erBarnetFødt"
            control={control}
            legend={intl.formatMessage({ id: 'Registrering.TerminOgFodsel.ErBarnetFodt' })}
            validate={[required]}
            readOnly={readOnly}
          >
            <Radio value={true} size="small">
              <FormattedMessage id="Registrering.TerminOgFodsel.ErFodt" />
            </Radio>
            <Radio value={false} size="small">
              <FormattedMessage id="Registrering.TerminOgFodsel.ErIkkeFodt" />
            </Radio>
          </RhfRadioGroup>
          {erBarnetFødt !== undefined && (
            <VStack gap="space-16">
              {!erBarnetFødt && (
                <>
                  <HStack gap="space-16">
                    <RhfDatepicker
                      name="termindato"
                      control={control}
                      label={intl.formatMessage({ id: 'Registrering.TerminOgFodsel.Termindato' })}
                      readOnly={readOnly}
                      fromDate={minTermindato().toDate()}
                      toDate={maxTermindato().toDate()}
                      defaultMonth={iDag}
                      validate={[
                        required,
                        hasValidDate,
                        dateAfterOrEqual(minTermindato()),
                        dateBeforeOrEqual(maxTermindato()),
                      ]}
                    />
                    <RhfTextField
                      name="antallBarn"
                      control={control}
                      label={intl.formatMessage({ id: 'Registrering.TerminOgFodsel.AntallBarn' })}
                      readOnly={readOnly}
                      parse={value => {
                        const parsedValue = Number.parseInt(value.toString(), 10);
                        return Number.isNaN(parsedValue) ? value : parsedValue;
                      }}
                      validate={[required, hasValidInteger, validateMinAntallBarn, validateMaxAntallBarn]}
                    />
                  </HStack>
                  <RhfDatepicker
                    name="terminbekreftelseDato"
                    control={control}
                    label={intl.formatMessage({ id: 'Registrering.TerminOgFodsel.UtstedtDato' })}
                    readOnly={readOnly}
                    fromDate={minTerminbekreftelseDato().toDate()}
                    toDate={maxTerminbekreftelseDato().toDate()}
                    defaultMonth={iDag}
                    validate={[hasValidDate, validerTerminBekreftelse(getValues)]}
                  />
                </>
              )}
              {erBarnetFødt && (
                <>
                  <HStack gap="space-16">
                    <RhfDatepicker
                      name="fødselsdato"
                      control={control}
                      label={intl.formatMessage({ id: 'Registrering.TerminOgFodsel.Fodselsdato' })}
                      readOnly={readOnly}
                      validate={[required, hasValidDate, dateAfterOrEqual(minFodselsdato()), dateBeforeOrEqualToToday]}
                      fromDate={minFodselsdato().toDate()}
                      toDate={maxFodselsdato().toDate()}
                    />
                    <RhfTextField
                      name="antallBarn"
                      control={control}
                      label={intl.formatMessage({ id: 'Registrering.TerminOgFodsel.AntallBarn' })}
                      readOnly={readOnly}
                      parse={value => {
                        const parsedValue = Number.parseInt(value.toString(), 10);
                        return Number.isNaN(parsedValue) ? value : parsedValue;
                      }}
                      validate={[required, hasValidInteger, validateMinAntallBarn, validateMaxAntallBarn]}
                    />
                  </HStack>
                  {erForeldrepenger && (
                    <Alert size="small" variant="info">
                      <Label size="small">
                        {intl.formatMessage({ id: 'Registrering.TerminOgFodsel.RettTilPrematuruker' })}
                      </Label>
                    </Alert>
                  )}
                  <RhfDatepicker
                    name="termindato"
                    control={control}
                    label={intl.formatMessage({ id: 'Registrering.TerminOgFodsel.Termindato' })}
                    readOnly={readOnly}
                    validate={[
                      hasValidDate,
                      dateAfterOrEqual(minTermindato()),
                      dateBeforeOrEqual(maxTermindato()),
                      validateTermin(getValues),
                    ]}
                    fromDate={minTermindato().toDate()}
                    toDate={maxTermindato().toDate()}
                    defaultMonth={iDag}
                  />
                </>
              )}
            </VStack>
          )}
        </VStack>
      </BorderBox>
    </RawIntlProvider>
  );
};

TerminOgFodselPanel.initialValues = (): FormValues => ({
  erBarnetFødt: undefined,
});

TerminOgFodselPanel.transformValues = ({
  antallBarn,
  erBarnetFødt,
  fødselsdato,
  termindato,
  terminbekreftelseDato,
}: FormValues): TransformFormValues =>
  erBarnetFødt
    ? {
        erBarnetFødt: true,
        termindato,
        fødselsdato,
        antallBarn,
      }
    : {
        erBarnetFødt: false,
        termindato,
        terminbekreftelseDato,
        antallBarnFraTerminbekreftelse: antallBarn,
      };
