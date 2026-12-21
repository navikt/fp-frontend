import { type ReactElement } from 'react';
import { FormattedMessage } from 'react-intl';

import { dateFormat } from '@navikt/ft-utils';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import type {
  Behandlingsresultat,
  BehandlingsresultatDtoFpTilbake,
  BehandlingStatus,
  KodeverkMedNavn,
  TotrinnskontrollAksjonspunkt,
  TotrinnskontrollAksjonspunkterDtoFpTilbake,
} from '@navikt/fp-types';

import {
  totrinnskontrollaksjonspunktTextCodes,
  totrinnsTilbakekrevingkontrollaksjonspunktTextCodes,
} from '../../totrinnskontrollaksjonspunktTextCodes';
import { OpptjeningTotrinnText } from './OpptjeningTotrinnText';

import type messages from '../../../i18n/nb_NO.json';

type FormattedMessageElement = ReactElement<React.ComponentProps<typeof FormattedMessage>, typeof FormattedMessage>;

const buildVarigEndringBeregningText = (
  beregningDto?: TotrinnskontrollAksjonspunkt['beregningDto'],
): FormattedMessageElement =>
  beregningDto?.fastsattVarigEndringNæring ? (
    <FormattedMessage id="ToTrinnsForm.Beregning.VarigEndring" />
  ) : (
    <FormattedMessage id="ToTrinnsForm.Beregning.IkkeVarigEndring" />
  );

const buildUttakText = ({ aksjonspunktKode, uttakPerioder }: TotrinnskontrollAksjonspunkt) =>
  uttakPerioder.map((uttakperiode): FormattedMessageElement => {
    const fom = dateFormat(uttakperiode.fom);
    const tom = dateFormat(uttakperiode.tom);
    let id: keyof typeof messages;

    if (uttakperiode.typeEndring === 'SLETTET') {
      id = 'ToTrinnsForm.AvklarUttak.PeriodeSlettet';
    } else if (uttakperiode.typeEndring === 'LAGT_TIL') {
      id = 'ToTrinnsForm.AvklarUttak.PeriodeLagtTil';
    } else {
      if (
        aksjonspunktKode === AksjonspunktKode.FASTSETT_UTTAKPERIODER ||
        aksjonspunktKode === AksjonspunktKode.FASTSETT_UTTAK_STORTINGSREPRESENTANT
      ) {
        id = 'ToTrinnsForm.ManueltFastsattUttak.PeriodeEndret';
      } else {
        id = 'ToTrinnsForm.AvklarUttak.PeriodeEndret';
      }
    }

    return <FormattedMessage key={`${id}-${fom}-${tom}`} id={id} values={{ a: fom, b: tom }} />;
  });

const buildOpptjeningText = ({ opptjeningAktiviteter }: TotrinnskontrollAksjonspunkt): FormattedMessageElement[] =>
  opptjeningAktiviteter.map(aktivitet => <OpptjeningTotrinnText key={aktivitet.aktivitetType} aktivitet={aktivitet} />);

const getTextFromAksjonspunktkode = ({
  aksjonspunktKode,
}: TotrinnskontrollAksjonspunkt | TotrinnskontrollAksjonspunkterDtoFpTilbake): FormattedMessageElement[] => {
  const aksjonspunktTextId = totrinnskontrollaksjonspunktTextCodes[aksjonspunktKode];
  return aksjonspunktTextId && typeof aksjonspunktTextId === 'string'
    ? [<FormattedMessage key={aksjonspunktTextId} id={aksjonspunktTextId} />]
    : [];
};

const getTextFromTilbakekrevingAksjonspunktkode = (
  aksjonspunkt: TotrinnskontrollAksjonspunkterDtoFpTilbake,
): FormattedMessageElement[] => {
  const aksjonspunktTextId = totrinnsTilbakekrevingkontrollaksjonspunktTextCodes[aksjonspunkt.aksjonspunktKode];
  return aksjonspunktTextId && typeof aksjonspunktTextId === 'string'
    ? [<FormattedMessage key={aksjonspunktTextId} id={aksjonspunktTextId} />]
    : [];
};

const getFaktaOmBeregningText = (
  faktaOmBeregningTilfeller: KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[],
  beregningDto?: TotrinnskontrollAksjonspunkt['beregningDto'],
): FormattedMessageElement[] => {
  if (!beregningDto?.faktaOmBeregningTilfeller) {
    return [];
  }

  return beregningDto.faktaOmBeregningTilfeller.flatMap(kode => {
    const t = faktaOmBeregningTilfeller.find(tilfelle => tilfelle.kode === kode);
    return t ? [<span key={t.navn}>{t.navn}</span>] : [];
  });
};

const getTextForKlageHelper = (
  behandlingsresultat?: Behandlingsresultat | BehandlingsresultatDtoFpTilbake,
): FormattedMessageElement | undefined => {
  switch (behandlingsresultat?.type) {
    case 'KLAGE_YTELSESVEDTAK_STADFESTET': {
      return <FormattedMessage id="ToTrinnsForm.Klage.StadfesteYtelsesVedtak" />;
    }
    case 'KLAGE_YTELSESVEDTAK_OPPHEVET': {
      return <FormattedMessage id="ToTrinnsForm.Klage.OppheveYtelsesVedtak" />;
    }
    case 'KLAGE_AVVIST': {
      return <FormattedMessage id="ToTrinnsForm.Klage.Avvist" />;
    }
    case 'HJEMSENDE_UTEN_OPPHEVE': {
      return <FormattedMessage id="ToTrinnsForm.Klage.HjemsendUtenOpphev" />;
    }
    case 'KLAGE_DELVIS_MEDHOLD': {
      return <FormattedMessage id="ToTrinnsForm.Klage.DelvisOmgjortTilGunst" />;
    }
    case 'KLAGE_OMGJORT_UGUNST': {
      return <FormattedMessage id="ToTrinnsForm.Klage.OmgjortTilUgunst" />;
    }
    case 'KLAGE_MEDHOLD': {
      return <FormattedMessage id="ToTrinnsForm.Klage.OmgjortTilGunst" />;
    }
  }
  return undefined;
};

const getTextForKlage = (
  behandlingStaus: BehandlingStatus,
  behandlingsresultat?: Behandlingsresultat | BehandlingsresultatDtoFpTilbake,
): FormattedMessageElement[] => {
  if (behandlingStaus === 'FVED') {
    const textForKlage = getTextForKlageHelper(behandlingsresultat);
    return textForKlage ? [textForKlage] : [];
  }
  return [];
};

const erKlageAksjonspunkt = (
  aksjonspunkt: TotrinnskontrollAksjonspunkt | TotrinnskontrollAksjonspunkterDtoFpTilbake,
): boolean =>
  aksjonspunkt.aksjonspunktKode === AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP ||
  aksjonspunkt.aksjonspunktKode === AksjonspunktKode.VURDERING_AV_FORMKRAV_KLAGE_NFP;

const getFpSakAksjonspunkttekst = (
  faktaOmBeregningTilfeller: KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[],
  aksjonspunkt: TotrinnskontrollAksjonspunkt,
): FormattedMessageElement[] | undefined => {
  const { aksjonspunktKode, beregningDto, uttakPerioder } = aksjonspunkt;
  if (aksjonspunktKode === AksjonspunktKode.VURDER_PERIODER_MED_OPPTJENING) {
    return buildOpptjeningText(aksjonspunkt);
  }
  if (aksjonspunktKode === AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE) {
    return [buildVarigEndringBeregningText(beregningDto)];
  }
  if (aksjonspunktKode === AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN) {
    return getFaktaOmBeregningText(faktaOmBeregningTilfeller, beregningDto);
  }

  if (isUttakAksjonspunkt(aksjonspunktKode) && uttakPerioder.length > 0) {
    return buildUttakText(aksjonspunkt);
  }

  if (isFaktaUttakAksjonspunkt(aksjonspunktKode)) {
    if (aksjonspunktKode === AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK) {
      return [
        <FormattedMessage
          key={AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK}
          id="ToTrinnsForm.AvklarUttak.EndretAvSaksbehandler"
        />,
        ...buildUttakText(aksjonspunkt),
      ];
    }
    return buildUttakText(aksjonspunkt);
  }
  return undefined;
};

export type GetAksjonspunkttekstFn = (
  aksjonspunkt: TotrinnskontrollAksjonspunkt | TotrinnskontrollAksjonspunkterDtoFpTilbake,
) => FormattedMessageElement[];
export const getAksjonspunkttekst =
  (
    behandlingStatus: BehandlingStatus,
    faktaOmBeregningTilfeller: KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[],
    erTilbakekreving: boolean,
    behandlingsresultat?: Behandlingsresultat | BehandlingsresultatDtoFpTilbake,
  ) =>
  (
    aksjonspunkt: TotrinnskontrollAksjonspunkt | TotrinnskontrollAksjonspunkterDtoFpTilbake,
  ): FormattedMessageElement[] => {
    if ('beregningDto' in aksjonspunkt) {
      const fpSakTekster = getFpSakAksjonspunkttekst(faktaOmBeregningTilfeller, aksjonspunkt);
      if (fpSakTekster) {
        return fpSakTekster;
      }
    }
    if (erKlageAksjonspunkt(aksjonspunkt)) {
      return getTextForKlage(behandlingStatus, behandlingsresultat);
    }
    if (erTilbakekreving) {
      return getTextFromTilbakekrevingAksjonspunktkode(aksjonspunkt);
    }
    return getTextFromAksjonspunktkode(aksjonspunkt);
  };

const faktaUttakAksjonspunkter = [
  AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK,
  AksjonspunktKode.FAKTA_UTTAK_GRADERING_UKJENT_AKTIVITET,
  AksjonspunktKode.FAKTA_UTTAK_INGEN_PERIODER,
  AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO,
  AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG,
];

const uttakAksjonspunkter = [
  AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER,
  AksjonspunktKode.FASTSETT_UTTAKPERIODER,
  AksjonspunktKode.FASTSETT_UTTAK_STORTINGSREPRESENTANT,
  AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_DØD,
  AksjonspunktKode.KONTROLLER_REALITETSBEHANDLING_ELLER_KLAGE,
  AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_SØKNADSFRIST,
  AksjonspunktKode.UTGÅTT_5067,
  AksjonspunktKode.UTGÅTT_5069,
  AksjonspunktKode.UTGÅTT_5075,
  AksjonspunktKode.UTGÅTT_5078,
  AksjonspunktKode.UTGÅTT_5079,
];

const aksjonspunktIsOfType =
  (validAksjonspunktCodes: string[]) =>
  (aksjonspunktCode: string): boolean =>
    validAksjonspunktCodes.includes(aksjonspunktCode);

const isFaktaUttakAksjonspunkt = aksjonspunktIsOfType(faktaUttakAksjonspunkter);
const isUttakAksjonspunkt = aksjonspunktIsOfType(uttakAksjonspunkter);
