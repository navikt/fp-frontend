import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { alleKodeverk } from '@navikt/fp-storybook-utils';
import type {
  BehandlingFpTilbake,
  TotrinnskontrollAksjonspunkt,
  TotrinnskontrollAksjonspunkterDtoFpTilbake,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
} from '@navikt/fp-types';

export const lagTotrinnskontrollContext = (
  skjermlenkeType: TotrinnskontrollSkjermlenkeContext['skjermlenkeType'],
  aksjonspunktKoder: AksjonspunktKode[],
  behandlet?: 'GODKJENT' | 'VURDER_PÅ_NYTT',
): TotrinnskontrollSkjermlenkeContext => ({
  skjermlenkeType,
  totrinnskontrollAksjonspunkter: aksjonspunktKoder.map(aksjonspunktKode => {
    const aksjonspunkt: TotrinnskontrollAksjonspunkt = {
      aksjonspunktKode,
      totrinnskontrollGodkjent: behandlet === 'GODKJENT',
      vurderPaNyttArsaker: behandlet === 'VURDER_PÅ_NYTT' ? ['FEIL_FAKTA', 'FEIL_LOV'] : [],
      besluttersBegrunnelse:
        behandlet === 'VURDER_PÅ_NYTT'
          ? 'Denne er ikke godkjent fordi det er feil i fakta og lovanvendelse. \n' +
            'Det er feil i beregning og det er ikke korrekt oppfølgning av loven.'
          : undefined,
      opptjeningAktiviteter: [],
      beregningDto: { fastsattVarigEndringNæring: false },
      uttakPerioder: [],
    };

    switch (aksjonspunktKode) {
      case AksjonspunktKode.VURDER_PERIODER_MED_OPPTJENING: {
        aksjonspunkt.opptjeningAktiviteter = [
          {
            aktivitetType: 'Arbeid',
            arbeidsgiverNavn: 'Testbedriften AS',
            orgnr: '999999999',
            erEndring: true,
            godkjent: true,
          },
          { aktivitetType: 'Næring', erEndring: false, godkjent: true },
          { aktivitetType: 'Dagpenger', erEndring: false, godkjent: false },
        ];
        break;
      }
      case AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE: {
        aksjonspunkt.beregningDto = { fastsattVarigEndringNæring: true };
        break;
      }
      case AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN: {
        aksjonspunkt.beregningDto = {
          fastsattVarigEndringNæring: false,
          faktaOmBeregningTilfeller: alleKodeverk.FaktaOmBeregningTilfelle.map(tilfelle => tilfelle.kode),
        };
        break;
      }
      case AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK:
      case AksjonspunktKode.FAKTA_UTTAK_GRADERING_UKJENT_AKTIVITET:
      case AksjonspunktKode.FAKTA_UTTAK_INGEN_PERIODER:
      case AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO:
      case AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG:
      case AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER:
      case AksjonspunktKode.FASTSETT_UTTAKPERIODER:
      case AksjonspunktKode.FASTSETT_UTTAK_STORTINGSREPRESENTANT: {
        aksjonspunkt.uttakPerioder = [
          { fom: '2026-01-05', tom: '2026-01-30', typeEndring: 'ENDRET' },
          { fom: '2026-02-02', tom: '2026-02-27', typeEndring: 'LAGT_TIL' },
          { fom: '2026-03-02', tom: '2026-03-27', typeEndring: 'SLETTET' },
        ];
        break;
      }
      default: {
        break;
      }
    }
    return aksjonspunkt;
  }),
});

export const lagTotrinnskontrollTilbakekrevingContext = (
  skjermlenkeType: TotrinnskontrollSkjermlenkeContextDtoFpTilbake['skjermlenkeType'],
  aksjonspunktKoder: BehandlingFpTilbake['aksjonspunkt'][number]['definisjon'][],
  behandlet?: 'GODKJENT' | 'VURDER_PÅ_NYTT',
): TotrinnskontrollSkjermlenkeContextDtoFpTilbake => ({
  skjermlenkeType,
  totrinnskontrollAksjonspunkter: aksjonspunktKoder.map(
    (aksjonspunktKode): TotrinnskontrollAksjonspunkterDtoFpTilbake => ({
      aksjonspunktKode,
      totrinnskontrollGodkjent: behandlet === 'GODKJENT',
      vurderPaNyttArsaker: behandlet === 'VURDER_PÅ_NYTT' ? ['FEIL_FAKTA', 'FEIL_LOV'] : [],
      besluttersBegrunnelse:
        behandlet === 'VURDER_PÅ_NYTT'
          ? 'Denne er ikke godkjent fordi det er feil i fakta og lovanvendelse. \n' +
            'Det er feil i beregning og det er ikke korrekt oppfølgning av loven.'
          : undefined,
    }),
  ),
});
