import { type FieldPath, useForm, useWatch } from 'react-hook-form';
import { FormattedMessage, useIntl } from 'react-intl';

import { Alert, Heading, HStack, Radio, VStack } from '@navikt/ds-react';
import { RhfDatepicker, RhfForm, RhfRadioGroup } from '@navikt/ft-form-hooks';
import { hasValidDate, required } from '@navikt/ft-form-validators';
import { AksjonspunktHelpTextHTML, ArrowBox } from '@navikt/ft-ui-komponenter';
import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import dayjs from 'dayjs';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { ProsessStegBegrunnelseTextField, ProsessStegSubmitButton } from '@navikt/fp-prosess-felles';
import type { Aksjonspunkt, Dokument, Innsyn, InnsynDokument } from '@navikt/fp-types';
import type { VurderInnsynAp } from '@navikt/fp-types-avklar-aksjonspunkter';
import {
  notEmpty,
  sortKodeverkByNavn,
  useFeltFeilFraServer,
  useMellomlagretFormData,
  usePanelDataContext,
} from '@navikt/fp-utils';

import { DocumentListInnsyn } from './DocumentListInnsyn';
import type { FormValues } from './formValues';
import { VedtakDocuments } from './VedtakDocuments';

const FELTNAVN_FRA_SERVER: Partial<Record<string, FieldPath<FormValues>>> = {
  fristDato: 'fristDato',
  mottattDato: 'mottattDato',
  innsynResultatType: 'innsynResultatType',
  begrunnelse: 'begrunnelse',
};

const hentDokumenterMedNavnOgFikkInnsyn = (dokumenter: InnsynDokument[]): Record<string, boolean> =>
  dokumenter.reduce((acc: Record<string, boolean>, d: InnsynDokument) => {
    const dokumentNavn = `dokument_${d.dokumentId}`;
    return {
      [dokumentNavn]: d.fikkInnsyn,
      ...acc,
    };
  }, {});

const getDocumentsStatus = (values: FormValues, documents: Dokument[]) =>
  documents.map(document => ({
    dokumentId: document.dokumentId,
    journalpostId: document.journalpostId,
    fikkInnsyn: !!values[`dokument_${document.dokumentId}`],
  }));

// Samme dokument kan ligge på flere behandlinger under samme fagsak.
const getFilteredReceivedDocuments = (allDocuments: Dokument[]): Dokument[] => {
  const filteredDocuments = allDocuments.filter(doc => doc.kommunikasjonsretning === 'INN');
  for (const doc of allDocuments) {
    if (filteredDocuments.every(fd => fd.dokumentId !== doc.dokumentId)) {
      filteredDocuments.push(doc);
    }
  }
  return filteredDocuments;
};

const erInnvilget = (innsynResultatType: FormValues['innsynResultatType']): boolean =>
  innsynResultatType === 'INNV' || innsynResultatType === 'DELV';

const skalSettesPåVent = (
  innsynResultatType: FormValues['innsynResultatType'],
  sattPaVent: FormValues['sattPaVent'],
): boolean => erInnvilget(innsynResultatType) && !!sattPaVent;

interface Props {
  innsyn?: Innsyn;
  alleDokumenter?: Dokument[];
}

export const InnsynForm = ({ innsyn, alleDokumenter = [] }: Props) => {
  const intl = useIntl();

  const { fagsak, alleKodeverk, isSubmittable, aksjonspunkterForPanel, submitCallback, isReadOnly, behandling } =
    usePanelDataContext<VurderInnsynAp>();

  const { mellomlagretFormData, setMellomlagretFormData } = useMellomlagretFormData<FormValues>();

  const formMethods = useForm<FormValues>({
    defaultValues:
      mellomlagretFormData ?? buildInitialValues(aksjonspunkterForPanel, behandling.fristBehandlingPåVent, innsyn),
  });

  const feilUtenFelt = useFeltFeilFraServer(formMethods.setError, FELTNAVN_FRA_SERVER);

  const documents = getFilteredReceivedDocuments(alleDokumenter);

  const innsynResultatTyper = alleKodeverk['InnsynResultatType'].toSorted((t1, t2) => sortKodeverkByNavn(t2, t1));

  const isApOpen = aksjonspunkterForPanel[0]?.status === 'OPPR';

  const innsynResultatTypeKode = useWatch({ control: formMethods.control, name: 'innsynResultatType' });
  const sattPaVent = useWatch({ control: formMethods.control, name: 'sattPaVent' });

  return (
    <RhfForm
      formMethods={formMethods}
      onSubmit={values => submitCallback(transformValues(values, alleDokumenter))}
      setDataOnUnmount={setMellomlagretFormData}
    >
      <VStack gap="space-24">
        <Heading size="small" level="2">
          <FormattedMessage id="InnsynForm.Innsynsbehandling" />
        </Heading>

        {isApOpen && (
          <AksjonspunktHelpTextHTML>
            <FormattedMessage id="InnsynForm.VurderKravetOmInnsyn" />
          </AksjonspunktHelpTextHTML>
        )}

        <RhfDatepicker
          size="small"
          name="mottattDato"
          control={formMethods.control}
          label={<FormattedMessage id="InnsynForm.DatoMottattKrav" />}
          readOnly={isReadOnly}
          isEdited={!isApOpen}
          validate={[required, hasValidDate]}
        />

        <VedtakDocuments vedtaksdokumenter={innsyn?.vedtaksdokumentasjon ?? []} />

        <DocumentListInnsyn saksNr={fagsak.saksnummer} documents={documents} readOnly={isReadOnly} />

        <ProsessStegBegrunnelseTextField readOnly={isReadOnly} />

        <VStack gap="space-12">
          <RhfRadioGroup
            size="small"
            name="innsynResultatType"
            control={formMethods.control}
            legend={<FormattedMessage id="InnsynForm.Resultat" />}
            validate={[required]}
            readOnly={isReadOnly}
            isEdited={!isApOpen}
          >
            <HStack gap="space-0 space-16">
              {innsynResultatTyper.map(irt => (
                <Radio key={irt.kode} value={irt.kode} size="small">
                  {irt.navn}
                </Radio>
              ))}
            </HStack>
          </RhfRadioGroup>

          {erInnvilget(innsynResultatTypeKode) && (
            <ArrowBox alignOffset={innsynResultatTypeKode === 'INNV' ? 28 : 176}>
              <VStack gap="space-16">
                <RhfRadioGroup
                  size="small"
                  name="sattPaVent"
                  control={formMethods.control}
                  legend={<FormattedMessage id="InnsynForm.VelgVidereAksjon" />}
                  validate={[required]}
                  readOnly={isReadOnly}
                  isEdited={!isApOpen}
                >
                  <HStack gap="space-0 space-16">
                    <Radio value={true} size="small">
                      <FormattedMessage id="InnsynForm.SettBehandlingPåVent" />
                    </Radio>
                    <Radio value={false} size="small">
                      <FormattedMessage id="InnsynForm.ForeslåOgFatteVedtak" />
                    </Radio>
                  </HStack>
                </RhfRadioGroup>

                {sattPaVent && (
                  <RhfDatepicker
                    name="fristDato"
                    control={formMethods.control}
                    label={<FormattedMessage id="InnsynForm.FristDato" />}
                    readOnly={isReadOnly}
                    isEdited={!isApOpen}
                    validate={[required, hasValidDate]}
                  />
                )}
              </VStack>
            </ArrowBox>
          )}
        </VStack>

        {feilUtenFelt.length > 0 && (
          <Alert variant="error" size="small">
            {feilUtenFelt.map(f => (
              <div key={f.navn}>{f.melding}</div>
            ))}
          </Alert>
        )}

        <ProsessStegSubmitButton
          isReadOnly={isReadOnly}
          isSubmittable={isSubmittable}
          isSubmitting={formMethods.formState.isSubmitting}
          isDirty={formMethods.formState.isDirty}
          text={
            skalSettesPåVent(innsynResultatTypeKode, sattPaVent)
              ? intl.formatMessage({ id: 'SubmitButton.SettPåVent' })
              : undefined
          }
        />
      </VStack>
    </RhfForm>
  );
};

const buildInitialValues = (
  aksjonspunkter: Aksjonspunkt[],
  fristBehandlingPåVent?: string,
  innsyn?: Innsyn,
): FormValues => ({
  mottattDato: innsyn?.innsynMottattDato,
  innsynResultatType: innsyn?.innsynResultatType,
  fristDato: fristBehandlingPåVent ?? dayjs().add(3, 'days').format(ISO_DATE_FORMAT),
  sattPaVent: aksjonspunkter[0]?.status === 'OPPR' ? undefined : !!fristBehandlingPåVent,
  ...ProsessStegBegrunnelseTextField.buildInitialValues(aksjonspunkter),
  ...hentDokumenterMedNavnOgFikkInnsyn(innsyn?.dokumenter ?? []),
});

const transformValues = (values: FormValues, documents: Dokument[]): VurderInnsynAp => {
  const sattPåVent = skalSettesPåVent(values.innsynResultatType, values.sattPaVent);
  return {
    kode: AksjonspunktKode.VURDER_INNSYN,
    innsynDokumenter: getDocumentsStatus(values, documents),
    mottattDato: notEmpty(values.mottattDato),
    innsynResultatType: notEmpty(values.innsynResultatType),
    ...(sattPåVent ? { fristDato: values.fristDato } : {}),
    sattPåVent,
    begrunnelse: values.begrunnelse,
  };
};
