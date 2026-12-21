import { useForm, useWatch } from 'react-hook-form';
import { FormattedMessage } from 'react-intl';
import { type Location } from 'react-router';

import { Button, HStack, Link, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { AksjonspunktHelpTextHTML } from '@navikt/ft-ui-komponenter';
import { decodeHtmlEntity } from '@navikt/ft-utils';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import type {
  FagsakBehandlingDto,
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
  KonsekvensForYtelsen,
  SkjermlenkeType,
  SkjermlenkeTypeFpTilbake,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
  VurderÅrsak,
  VurderÅrsakFpSak,
} from '@navikt/fp-types';
import type { FatterVedtakAp } from '@navikt/fp-types-avklar-aksjonspunkter';
import { erTilbakekrevingBehandling } from '@navikt/fp-utils';

import type { AksjonspunktGodkjenningData, FormValues } from '../types/formValues';
import type { GetAksjonspunkttekstFn } from './aksjonspunktTekster/aksjonspunktTekstUtleder.tsx';
import { GodkjenningPanel } from './GodkjenningPanel';
import { TotrinnskontrollPanel } from './TotrinnskontrollPanel';

const erAlleGodkjent = (aksjonspunktGodkjenning: Record<string, AksjonspunktGodkjenningData>) =>
  Object.values(aksjonspunktGodkjenning).every(ap => ap.totrinnskontrollGodkjent);

const erAlleGodkjentEllerAvvist = (aksjonspunktGodkjenning: Record<string, AksjonspunktGodkjenningData>) =>
  Object.values(aksjonspunktGodkjenning).every(ap => ap.totrinnskontrollGodkjent !== undefined);

const harIkkeKonsekvenserForYtelsen = (
  konsekvenserForYtelsenKoder: KonsekvensForYtelsen[],
  behandling: FagsakBehandlingDto,
) => {
  if (!behandling.behandlingsresultat || erTilbakekrevingBehandling(behandling)) {
    return true;
  }
  const { konsekvenserForYtelsen } = behandling.behandlingsresultat;
  if (!Array.isArray(konsekvenserForYtelsen) || konsekvenserForYtelsen.length !== 1) {
    return true;
  }
  return !konsekvenserForYtelsenKoder.includes(konsekvenserForYtelsen[0]!);
};

const finnArsaker = (vurderPaNyttArsaker: VurderÅrsak[]) =>
  vurderPaNyttArsaker.reduce((acc, arsak) => {
    if (arsak === 'FEIL_FAKTA') {
      return { ...acc, feilFakta: true };
    }
    if (arsak === 'FEIL_LOV') {
      return { ...acc, feilLov: true };
    }
    if (arsak === 'FEIL_REGEL') {
      return { ...acc, feilSkjønn: true };
    }
    if (arsak === 'SKJØNN') {
      return { ...acc, feilSkjønn: true };
    }
    if (arsak === 'UTREDNING') {
      return { ...acc, feilUtredning: true };
    }
    if (arsak === 'SAKSFLYT' || arsak === 'ANNET') {
      return { ...acc, feilSaksflyt: true };
    }
    if (arsak === 'BEGRUNNELSE') {
      return { ...acc, feilBegrunnelse: true };
    }
    return {};
  }, {});

export type ApData = {
  fatterVedtakAksjonspunktDto: {
    '@type': typeof AksjonspunktKode.FATTER_VEDTAK | '5005';
  } & FatterVedtakAp;
  erAlleAksjonspunktGodkjent: boolean;
};

interface Props {
  behandling: FagsakBehandlingDto;
  totrinnskontrollSkjermlenkeContext: (
    TotrinnskontrollSkjermlenkeContext | TotrinnskontrollSkjermlenkeContextDtoFpTilbake
  )[];
  forhandsvisVedtaksbrev: () => void;
  readOnly: boolean;
  erTilbakekreving: boolean;
  skjermlenkeTyper: KodeverkMedNavn<'SkjermlenkeType'>[] | KodeverkMedNavnTilbakekreving<'SkjermlenkeType'>[];
  erBehandlingEtterKlage: boolean;
  lagLenke: (skjermlenkeCode: SkjermlenkeType | SkjermlenkeTypeFpTilbake) => Location | undefined;
  onSubmit: (data: ApData) => Promise<void>;
  beslutterFormData?: FormValues;
  setBeslutterFormData: (data?: FormValues) => void;
  getAksjonspunkttekstFn: GetAksjonspunkttekstFn;
}

export const TotrinnskontrollBeslutterForm = ({
  behandling,
  onSubmit,
  forhandsvisVedtaksbrev,
  readOnly,
  erBehandlingEtterKlage,
  skjermlenkeTyper,
  erTilbakekreving,
  totrinnskontrollSkjermlenkeContext,
  lagLenke,
  beslutterFormData,
  setBeslutterFormData,
  getAksjonspunkttekstFn,
}: Props) => {
  const erKlage = behandling.type === 'BT-003';
  const erAnke = behandling.type === 'BT-008';
  const harIkkeKonsekvensForYtelse = harIkkeKonsekvenserForYtelsen(
    ['ENDRING_I_FORDELING_AV_YTELSEN', 'INGEN_ENDRING'],
    behandling,
  );

  const defaultValues = buildInitialValues(totrinnskontrollSkjermlenkeContext);
  const formMethods = useForm({
    defaultValues: beslutterFormData || defaultValues,
  });

  const aksjonspunktGodkjenning = useWatch({ control: formMethods.control, name: 'aksjonspunktGodkjenning' });

  if (!behandling.toTrinnsBehandling) {
    return null;
  }

  return (
    <RhfForm
      formMethods={formMethods}
      onSubmit={data => onSubmit(transformValues(data, erTilbakekreving))}
      setDataOnUnmount={setBeslutterFormData}
    >
      <VStack gap="space-24">
        {!readOnly && (
          <AksjonspunktHelpTextHTML>
            <FormattedMessage id="HelpText.ToTrinnsKontroll" />
          </AksjonspunktHelpTextHTML>
        )}

        <TotrinnskontrollPanel
          totrinnskontrollSkjermlenkeContext={totrinnskontrollSkjermlenkeContext}
          skjermlenkeTyper={skjermlenkeTyper}
          lagLenke={lagLenke}
          getAksjonspunkttekstFn={getAksjonspunkttekstFn}
          renderVurdering={({ aksjonspunktKode }, label) => (
            <GodkjenningPanel readOnly={readOnly} aksjonspunktKode={aksjonspunktKode} label={label} />
          )}
        />

        <HStack gap="space-16" className="mb-12">
          <Button
            variant="primary"
            size="small"
            disabled={
              !erAlleGodkjent(aksjonspunktGodkjenning) ||
              !erAlleGodkjentEllerAvvist(aksjonspunktGodkjenning) ||
              formMethods.formState.isSubmitting
            }
            loading={formMethods.formState.isSubmitting}
          >
            <FormattedMessage id="ToTrinnsForm.Godkjenn" />
          </Button>
          <Button
            variant="primary"
            size="small"
            disabled={
              erAlleGodkjent(aksjonspunktGodkjenning) ||
              !erAlleGodkjentEllerAvvist(aksjonspunktGodkjenning) ||
              formMethods.formState.isSubmitting
            }
            loading={formMethods.formState.isSubmitting}
          >
            <FormattedMessage id="ToTrinnsForm.SendTilbake" />
          </Button>
          {!erKlage && !erBehandlingEtterKlage && !erAnke && !erTilbakekreving && harIkkeKonsekvensForYtelse && (
            <Link href="#" onClick={forhandsvisVedtaksbrev}>
              <FormattedMessage id="ToTrinnsForm.ForhandvisBrev" />
            </Link>
          )}
        </HStack>
      </VStack>
    </RhfForm>
  );
};

const buildInitialValues = (skjermlenker: Props['totrinnskontrollSkjermlenkeContext']): FormValues => ({
  aksjonspunktGodkjenning: Object.fromEntries<AksjonspunktGodkjenningData>(
    skjermlenker
      .flatMap(({ totrinnskontrollAksjonspunkter }) => totrinnskontrollAksjonspunkter)
      .map(({ aksjonspunktKode, totrinnskontrollGodkjent, besluttersBegrunnelse, vurderPaNyttArsaker }) => [
        aksjonspunktKode,
        {
          totrinnskontrollGodkjent:
            !totrinnskontrollGodkjent && vurderPaNyttArsaker.length === 0 ? undefined : totrinnskontrollGodkjent,
          besluttersBegrunnelse: decodeHtmlEntity(besluttersBegrunnelse ?? undefined),
          ...finnArsaker(vurderPaNyttArsaker),
        },
      ]),
  ),
});

const transformValues = (values: FormValues, erTilbakekreving: boolean) => {
  const aksjonspunktGodkjenningDtos = Object.entries(values.aksjonspunktGodkjenning).map(
    ([aksjonspunktKode, apData]) => ({
      aksjonspunktKode,
      godkjent: !!apData.totrinnskontrollGodkjent,
      begrunnelse: apData.besluttersBegrunnelse,
      arsaker: getArsaker(apData),
    }),
  );

  const kode = erTilbakekreving ? ('5005' as const) : AksjonspunktKode.FATTER_VEDTAK;
  const fatterVedtakAksjonspunktDto = {
    '@type': kode,
    kode,
    begrunnelse: undefined,
    aksjonspunktGodkjenningDtos,
  };

  return {
    fatterVedtakAksjonspunktDto,
    erAlleAksjonspunktGodkjent: Object.values(values.aksjonspunktGodkjenning).every(ap => ap.totrinnskontrollGodkjent),
  };
};

const getArsaker = (apData: AksjonspunktGodkjenningData): VurderÅrsakFpSak[] => {
  const arsaker = new Array<VurderÅrsakFpSak>();
  if (apData.feilFakta) {
    arsaker.push('FEIL_FAKTA');
  }
  if (apData.feilLov) {
    arsaker.push('FEIL_LOV');
  }
  if (apData.feilSkjønn) {
    arsaker.push('SKJØNN');
  }
  if (apData.feilUtredning) {
    arsaker.push('UTREDNING');
  }
  if (apData.feilSaksflyt) {
    arsaker.push('SAKSFLYT');
  }
  if (apData.feilBegrunnelse) {
    arsaker.push('BEGRUNNELSE');
  }
  return arsaker;
};
