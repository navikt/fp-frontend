import type { ReactElement } from 'react';
import { useController, useFormContext, type UseFormGetValues } from 'react-hook-form';
import { FormattedMessage } from 'react-intl';

import { Fieldset, HStack, Radio, RadioGroup, VStack } from '@navikt/ds-react';
import { RhfCheckbox, RhfTextarea, useCustomValidation } from '@navikt/ft-form-hooks';
import { hasValidText, isRequiredMessage, maxLength, minLength, required } from '@navikt/ft-form-validators';
import { ArrowBox } from '@navikt/ft-ui-komponenter';

import type { AksjonspunktGodkjenningData } from '../types/formValues';

const minLength3 = minLength(3);
const maxLength2000 = maxLength(2000);

const FIELD_ARRAY_NAME = 'aksjonspunktGodkjenning';

const harIkkeValgtMinstEnFakta = (
  getValues: UseFormGetValues<{
    aksjonspunktGodkjenning: Record<string, AksjonspunktGodkjenningData>;
  }>,
  aksjonspunktKode: string,
) =>
  !getValues(`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilFakta`) &&
  !getValues(`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilLov`) &&
  !getValues(`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilSkjønn`) &&
  !getValues(`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilUtredning`) &&
  !getValues(`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilSaksflyt`) &&
  !getValues(`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilBegrunnelse`);

interface Props {
  aksjonspunktKode: string;
  label: ReactElement[];
  readOnly: boolean;
}

export const GodkjenningPanel = ({ label, readOnly, aksjonspunktKode }: Props) => {
  const { getValues, control } = useFormContext<{
    aksjonspunktGodkjenning: Record<string, AksjonspunktGodkjenningData>;
  }>();

  const {
    field: { name, value: totrinnskontrollGodkjent, onChange, ref },
    fieldState: { error },
  } = useController({
    name: `${FIELD_ARRAY_NAME}.${aksjonspunktKode}.totrinnskontrollGodkjent`,
    control,
  });

  const feilmelding =
    !totrinnskontrollGodkjent && harIkkeValgtMinstEnFakta(getValues, aksjonspunktKode)
      ? isRequiredMessage()
      : undefined;
  const errorMessage = useCustomValidation(`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.faktagruppe`, feilmelding);

  return (
    <VStack gap="space-12">
      <RadioGroup
        name={name}
        value={totrinnskontrollGodkjent ?? null}
        onChange={onChange}
        error={error?.message}
        size="small"
        aria-readonly={readOnly}
        readOnly={readOnly}
        legend={
          label.length > 0 ? (
            <VStack as="span" gap="space-4">
              {label}
            </VStack>
          ) : (
            <FormattedMessage id="GodkjenningPanel.Aksjonspunkt" values={{ kode: aksjonspunktKode }} />
          )
        }
        hideLegend={label.length === 0}
      >
        <HStack gap="space-16">
          <Radio ref={ref} value={true} size="small">
            <FormattedMessage id="ApprovalField.Godkjent" />
          </Radio>
          <Radio value={false} size="small">
            <FormattedMessage id="ApprovalField.Vurder" />
          </Radio>
        </HStack>
      </RadioGroup>

      {totrinnskontrollGodkjent === false && (
        <ArrowBox alignOffset={110}>
          <VStack gap="space-16">
            <Fieldset
              size="small"
              legend={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Arsak" />}
              description={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Forklaring" />}
              error={errorMessage}
            >
              <HStack justify="space-between" className="w-full max-w-[300px]">
                <VStack gap="space-4">
                  <RhfCheckbox
                    name={`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilFakta`}
                    control={control}
                    label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Fakta" />}
                    readOnly={readOnly}
                  />
                  <RhfCheckbox
                    name={`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilSkjønn`}
                    control={control}
                    label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Skjønn" />}
                    readOnly={readOnly}
                  />
                  <RhfCheckbox
                    name={`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilLov`}
                    control={control}
                    label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Lovanvendelse" />}
                    readOnly={readOnly}
                  />
                </VStack>
                <VStack gap="space-4">
                  <RhfCheckbox
                    name={`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilUtredning`}
                    control={control}
                    label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Utredning" />}
                    readOnly={readOnly}
                  />
                  <RhfCheckbox
                    name={`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilSaksflyt`}
                    control={control}
                    label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Saksflyt" />}
                    readOnly={readOnly}
                  />
                  <RhfCheckbox
                    name={`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.feilBegrunnelse`}
                    control={control}
                    label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Begrunnelse" />}
                    readOnly={readOnly}
                  />
                </VStack>
              </HStack>
            </Fieldset>
            <RhfTextarea
              name={`${FIELD_ARRAY_NAME}.${aksjonspunktKode}.besluttersBegrunnelse`}
              control={control}
              label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Begrunnelse" />}
              validate={[required, minLength3, maxLength2000, hasValidText]}
              readOnly={readOnly}
            />
          </VStack>
        </ArrowBox>
      )}
    </VStack>
  );
};
