import { type ReactElement } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormattedMessage } from 'react-intl';

import { Heading, Radio, VStack } from '@navikt/ds-react';
import { RhfCheckbox, RhfRadioGroup, RhfSelect, RhfTextField } from '@navikt/ft-form-hooks';
import {
  harSammeFodselsnummerSomSoker,
  hasValidFodselsnummer,
  hasValidFodselsnummerFormat,
  maxLength,
  required,
} from '@navikt/ft-form-validators';
import { ArrowBox } from '@navikt/ft-ui-komponenter';

import type { AlleKodeverk, KodeverkMedNavn } from '@navikt/fp-types';
import { notEmpty, sortKodeverkByNavn } from '@navikt/fp-utils';

import { ANNEN_FORELDER_NAME_PREFIX, KAN_IKKE_OPPGI_NAME_PREFIX } from '../constant';
import type { AnnenForelderFormValues, AnnenForelderSubFormValues } from '../types';
import type { KanIkkeOppgiAnnenForelderArsak } from './kanIkkeOppgiAnnenForelderArsak';

const maxLength20 = maxLength(20);

const filtrerLandOgLagOptions = (landkoder: KodeverkMedNavn<'Landkoder'>[]): ReactElement[] =>
  landkoder
    .filter(({ kode }) => kode !== 'NOR')
    .map(({ kode, navn }) => (
      <option value={kode} key={kode}>
        {navn}
      </option>
    ));

interface Props {
  readOnly?: boolean;
  alleKodeverk: AlleKodeverk;
  fagsakPersonnummer: string;
}

export const OppgiAnnenForelderPanel = ({ readOnly = true, alleKodeverk, fagsakPersonnummer }: Props) => {
  const {
    watch,
    control,
    trigger,
    formState: { isSubmitted },
  } = useFormContext<AnnenForelderFormValues>();

  const kanIkkeOppgiAnnenForelder = watch(`${ANNEN_FORELDER_NAME_PREFIX}.kanIkkeOppgiAnnenForelder`);
  const årsak = watch(`${ANNEN_FORELDER_NAME_PREFIX}.${KAN_IKKE_OPPGI_NAME_PREFIX}.årsak`);

  const landkoder = alleKodeverk['Landkoder'];
  const sorterteLand = landkoder.toSorted(sortKodeverkByNavn);

  return (
    <>
      <RhfTextField
        name={`${ANNEN_FORELDER_NAME_PREFIX}.fødselsnummer`}
        control={control}
        label={<FormattedMessage id="Registrering.TheOtherParent.Fodselsnummer" />}
        parse={value => (value ? value.toString().replaceAll(/\s/g, '') : value)}
        readOnly={readOnly}
        htmlSize={20}
        validate={
          kanIkkeOppgiAnnenForelder
            ? []
            : [
                required,
                hasValidFodselsnummerFormat,
                hasValidFodselsnummer,
                harSammeFodselsnummerSomSoker(fagsakPersonnummer),
              ]
        }
        disabled={kanIkkeOppgiAnnenForelder}
      />
      <VStack gap="space-12">
        <RhfCheckbox
          name={`${ANNEN_FORELDER_NAME_PREFIX}.kanIkkeOppgiAnnenForelder`}
          control={control}
          label={<FormattedMessage id="Registrering.TheOtherParent.CannotSpecifyOtherParent" />}
          readOnly={readOnly}
          onChange={() => (isSubmitted ? trigger() : undefined)}
        />
        {kanIkkeOppgiAnnenForelder === true && (
          <ArrowBox>
            <VStack gap="space-16">
              <Heading size="small" level="4">
                <FormattedMessage id="Registrering.TheOtherParent.CannotSpecifyOtherParent.Reason.Title" />
              </Heading>
              <RhfRadioGroup
                name={`${ANNEN_FORELDER_NAME_PREFIX}.${KAN_IKKE_OPPGI_NAME_PREFIX}.årsak`}
                control={control}
                legend={<FormattedMessage id="Registrering.TheOtherParent.CannotSpecifyOtherParent.Reason.Title" />}
                hideLegend
                validate={[required]}
                readOnly={readOnly}
              >
                <Radio value={'UKJENT_FORELDER' satisfies KanIkkeOppgiAnnenForelderArsak} size="small">
                  <FormattedMessage id="Registrering.TheOtherParent.CannotSpecifyOtherParent.Reason.1" />
                </Radio>
                <Radio value={'IKKE_NORSK_FNR' satisfies KanIkkeOppgiAnnenForelderArsak} size="small">
                  <FormattedMessage id="Registrering.TheOtherParent.CannotSpecifyOtherParent.Reason.2" />
                </Radio>
              </RhfRadioGroup>
              {årsak === 'IKKE_NORSK_FNR' && (
                <>
                  <RhfSelect
                    name={`${ANNEN_FORELDER_NAME_PREFIX}.${KAN_IKKE_OPPGI_NAME_PREFIX}.land`}
                    control={control}
                    label={<FormattedMessage id="Registrering.TheOtherParent.CannotSpecifyOtherParent.Land" />}
                    selectValues={filtrerLandOgLagOptions(sorterteLand)}
                    validate={[required]}
                    className="self-start"
                    readOnly={readOnly}
                  />

                  <RhfTextField
                    name={`${ANNEN_FORELDER_NAME_PREFIX}.${KAN_IKKE_OPPGI_NAME_PREFIX}.utenlandskFødselsnummer`}
                    control={control}
                    label={
                      <FormattedMessage id="Registrering.TheOtherParent.CannotSpecifyOtherParent.UtenlandsFodselsnummer" />
                    }
                    validate={[required, maxLength20]}
                    htmlSize={20}
                    readOnly={readOnly}
                  />
                </>
              )}
            </VStack>
          </ArrowBox>
        )}
      </VStack>
    </>
  );
};

OppgiAnnenForelderPanel.transformValues = ({
  fødselsnummer,
  kanIkkeOppgiAnnenForelder,
  kanIkkeOppgiBegrunnelse: { årsak, land, utenlandskFødselsnummer } = {},
}: AnnenForelderSubFormValues) => {
  if (kanIkkeOppgiAnnenForelder) {
    return {
      fødselsnummer: undefined,
      kanIkkeOppgiAnnenForelder: true,
      kanIkkeOppgiBegrunnelse:
        årsak === 'IKKE_NORSK_FNR'
          ? { årsak: notEmpty(årsak), land, utenlandskFødselsnummer }
          : { årsak: notEmpty(årsak) },
    };
  }

  return {
    fødselsnummer,
    kanIkkeOppgiAnnenForelder: false,
    kanIkkeOppgiBegrunnelse: undefined,
  };
};
