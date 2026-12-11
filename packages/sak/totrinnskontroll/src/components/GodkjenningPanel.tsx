import type { ReactNode } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { FormattedMessage } from 'react-intl';

import { ErrorMessage, Fieldset, HStack, Radio, VStack } from '@navikt/ds-react';
import { RhfCheckbox, RhfRadioGroup, RhfTextarea, useCustomValidation } from '@navikt/ft-form-hooks';
import { hasValidText, isRequiredMessage, maxLength, minLength, required } from '@navikt/ft-form-validators';
import { ArrowBox } from '@navikt/ft-ui-komponenter';

import type { FatterVedtakFormValues } from '../types/formValues';

const minLength3 = minLength(3);
const maxLength2000 = maxLength(2000);

const FIELD_ARRAY_NAME = 'aksjonspunktGodkjenning';

interface Props {
  index: number;
  readOnly: boolean;
  label: ReactNode[];
}

export const GodkjenningPanel = ({ index, readOnly, label }: Props) => {
  const { control } = useFormContext<FatterVedtakFormValues>();
  const vurdering = useWatch({ control, name: `${FIELD_ARRAY_NAME}.${index}` });
  const { totrinnskontrollGodkjent } = vurdering;
  const harValgtArsak =
    vurdering.feilFakta ||
    vurdering.feilLov ||
    vurdering.feilSkjønn ||
    vurdering.feilUtredning ||
    vurdering.feilSaksflyt ||
    vurdering.feilBegrunnelse;

  const feilmelding = !totrinnskontrollGodkjent && !harValgtArsak ? isRequiredMessage() : undefined;
  const errorMessage = useCustomValidation(`${FIELD_ARRAY_NAME}.${index}.faktagruppe`, feilmelding);

  return (
    <VStack gap="space-8">
      <RhfRadioGroup
        name={`${FIELD_ARRAY_NAME}.${index}.totrinnskontrollGodkjent`}
        control={control}
        readOnly={readOnly}
        legend={label}
      >
        <HStack gap="space-16">
          <Radio value={true} size="small">
            <FormattedMessage id="ApprovalField.Godkjent" />
          </Radio>
          <Radio value={false} size="small">
            <FormattedMessage id="ApprovalField.Vurder" />
          </Radio>
        </HStack>
      </RhfRadioGroup>
      {totrinnskontrollGodkjent === false && (
        <ArrowBox alignOffset={104}>
          <VStack gap="space-8">
            <VStack gap="space-16">
              <Fieldset
                legend={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Arsak" />}
                description={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Forklaring" />}
                size="small"
              >
                <HStack justify="space-between" style={{ width: '300px' }}>
                  <VStack gap="space-4">
                    <RhfCheckbox
                      name={`${FIELD_ARRAY_NAME}.${index}.feilFakta`}
                      control={control}
                      label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Fakta" />}
                      readOnly={readOnly}
                    />
                    <RhfCheckbox
                      name={`${FIELD_ARRAY_NAME}.${index}.feilSkjønn`}
                      control={control}
                      label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Skjønn" />}
                      readOnly={readOnly}
                    />
                    <RhfCheckbox
                      name={`${FIELD_ARRAY_NAME}.${index}.feilLov`}
                      control={control}
                      label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Lovanvendelse" />}
                      readOnly={readOnly}
                    />
                  </VStack>
                  <VStack gap="space-4">
                    <RhfCheckbox
                      name={`${FIELD_ARRAY_NAME}.${index}.feilUtredning`}
                      control={control}
                      label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Utredning" />}
                      readOnly={readOnly}
                    />
                    <RhfCheckbox
                      name={`${FIELD_ARRAY_NAME}.${index}.feilSaksflyt`}
                      control={control}
                      label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Saksflyt" />}
                      readOnly={readOnly}
                    />
                    <RhfCheckbox
                      name={`${FIELD_ARRAY_NAME}.${index}.feilBegrunnelse`}
                      control={control}
                      label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Begrunnelse" />}
                      readOnly={readOnly}
                    />
                  </VStack>
                </HStack>
              </Fieldset>

              {errorMessage && <ErrorMessage size="small">{errorMessage}</ErrorMessage>}

              <RhfTextarea
                name={`${FIELD_ARRAY_NAME}.${index}.besluttersBegrunnelse`}
                control={control}
                label={<FormattedMessage id="AksjonspunktGodkjenningArsakPanel.Begrunnelse" />}
                validate={[required, minLength3, maxLength2000, hasValidText]}
                readOnly={readOnly}
              />
            </VStack>
          </VStack>
        </ArrowBox>
      )}
    </VStack>
  );
};
