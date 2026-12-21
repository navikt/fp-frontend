import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { alleKodeverk } from '@navikt/fp-storybook-utils';
import type {
  Behandlingsresultat,
  BehandlingStatus,
  TotrinnskontrollAksjonspunkt,
  UttakPeriodeEndring,
} from '@navikt/fp-types';

import { totrinnskontrollaksjonspunktTextCodes } from '../../totrinnskontrollaksjonspunktTextCodes';
import { getAksjonspunkttekst } from './aksjonspunktTekstUtleder';
import { OpptjeningTotrinnText } from './OpptjeningTotrinnText';

const erTilbakekreving = false;

const behandlingStatus = 'OPPRE' satisfies BehandlingStatus;
const faktaOmBeregningTilfeller = alleKodeverk.FaktaOmBeregningTilfelle;

const defaultAksjonspunkt = {
  aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER,
  opptjeningAktiviteter: [],
  besluttersBegrunnelse: 'begrunnelse',
  totrinnskontrollGodkjent: false,
  beregningDto: { fastsattVarigEndringNæring: false, faktaOmBeregningTilfeller: [] },
  vurderPaNyttArsaker: [],
  uttakPerioder: [],
} satisfies TotrinnskontrollAksjonspunkt;

describe('aksjonspunktTekstUtleder', () => {
  describe('Tekstoppslag', () => {
    it.each(Object.entries(totrinnskontrollaksjonspunktTextCodes))(
      'skal bruke oppslagsverkets tekst-ID for aksjonspunkt %s',
      (aksjonspunktKode, tekstId) => {
        const aksjonspunkt = { ...defaultAksjonspunkt, aksjonspunktKode };

        const meldinger = getAksjonspunkttekst(
          behandlingStatus,
          faktaOmBeregningTilfeller,
          erTilbakekreving,
          aksjonspunkt,
        );

        expect(meldinger.map(melding => melding.props.id)).toEqual([tekstId]);
      },
    );
  });

  describe('Uttak', () => {
    describe('Endringer i uttaksperioder', () => {
      it.each([
        [AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER, 'SLETTET', 'ToTrinnsForm.AvklarUttak.PeriodeSlettet'],
        [AksjonspunktKode.FASTSETT_UTTAKPERIODER, 'SLETTET', 'ToTrinnsForm.AvklarUttak.PeriodeSlettet'],
        [AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER, 'LAGT_TIL', 'ToTrinnsForm.AvklarUttak.PeriodeLagtTil'],
        [AksjonspunktKode.FASTSETT_UTTAKPERIODER, 'LAGT_TIL', 'ToTrinnsForm.AvklarUttak.PeriodeLagtTil'],
        [AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER, 'ENDRET', 'ToTrinnsForm.EndreUttak.PeriodeEndret'],
        [AksjonspunktKode.FASTSETT_UTTAKPERIODER, 'ENDRET', 'ToTrinnsForm.ManueltFastsattUttak.PeriodeEndret'],
        [
          AksjonspunktKode.FASTSETT_UTTAK_STORTINGSREPRESENTANT,
          'ENDRET',
          'ToTrinnsForm.ManueltFastsattUttak.PeriodeEndret',
        ],
        [AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_DØD, 'ENDRET', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        [
          AksjonspunktKode.KONTROLLER_REALITETSBEHANDLING_ELLER_KLAGE,
          'ENDRET',
          'ToTrinnsForm.AvklarUttak.PeriodeEndret',
        ],
        [AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_SØKNADSFRIST, 'ENDRET', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        [AksjonspunktKode.UTGÅTT_5067, 'ENDRET', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        [AksjonspunktKode.UTGÅTT_5069, 'ENDRET', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        [AksjonspunktKode.UTGÅTT_5075, 'ENDRET', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        [AksjonspunktKode.UTGÅTT_5078, 'ENDRET', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        [AksjonspunktKode.UTGÅTT_5079, 'ENDRET', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
      ] satisfies [string, UttakPeriodeEndring['typeEndring'], string][])(
        'skal vise korrekt tekst for aksjonspunkt %s når perioden er %s',
        (aksjonspunktKode, typeEndring, forventetId) => {
          const aksjonspunkt = {
            ...defaultAksjonspunkt,
            aksjonspunktKode,
            uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring }],
          } satisfies TotrinnskontrollAksjonspunkt;

          const message = getAksjonspunkttekst(
            behandlingStatus,
            faktaOmBeregningTilfeller,
            erTilbakekreving,
            aksjonspunkt,
          );
          expect(message.map(melding => melding.props.id)).toEqual([forventetId]);
        },
      );
    });

    describe('Fakta om uttak', () => {
      const endretPeriode = {
        fom: '2024-05-01',
        tom: '2025-01-20',
        typeEndring: 'ENDRET',
      } satisfies UttakPeriodeEndring;

      it.each([
        [AksjonspunktKode.FAKTA_UTTAK_GRADERING_UKJENT_AKTIVITET, true, ['ToTrinnsForm.AvklarUttak.PeriodeEndret']],
        [AksjonspunktKode.FAKTA_UTTAK_INGEN_PERIODER, true, ['ToTrinnsForm.AvklarUttak.PeriodeEndret']],
        [
          AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO,
          true,
          ['ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        ],
        [
          AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG,
          true,
          ['ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        ],
        [
          AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK,
          true,
          ['ToTrinnsForm.AvklarUttak.EndretAvSaksbehandler', 'ToTrinnsForm.AvklarUttak.PeriodeEndret'],
        ],
        [AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK, false, ['ToTrinnsForm.AvklarUttak.EndretAvSaksbehandler']],
      ] satisfies [string, boolean, string[]][])(
        'skal vise korrekte tekster for aksjonspunkt %s (har endret periode: %s)',
        (aksjonspunktKode, harEndretPeriode, forventedeIder) => {
          const aksjonspunkt = {
            ...defaultAksjonspunkt,
            aksjonspunktKode,
            uttakPerioder: harEndretPeriode ? [endretPeriode] : [],
          } satisfies TotrinnskontrollAksjonspunkt;

          const message = getAksjonspunkttekst(
            behandlingStatus,
            faktaOmBeregningTilfeller,
            erTilbakekreving,
            aksjonspunkt,
          );
          expect(message.map(melding => melding.props.id)).toEqual(forventedeIder);
        },
      );
    });
  });

  describe('Klage', () => {
    it.each([
      ['KLAGE_MEDHOLD', 'ToTrinnsForm.Klage.OmgjortTilGunst'],
      ['KLAGE_DELVIS_MEDHOLD', 'ToTrinnsForm.Klage.DelvisOmgjortTilGunst'],
      ['KLAGE_OMGJORT_UGUNST', 'ToTrinnsForm.Klage.OmgjortTilUgunst'],
      ['KLAGE_YTELSESVEDTAK_OPPHEVET', 'ToTrinnsForm.Klage.OppheveYtelsesVedtak'],
      ['KLAGE_AVVIST', 'ToTrinnsForm.Klage.Avvist'],
      ['KLAGE_YTELSESVEDTAK_STADFESTET', 'ToTrinnsForm.Klage.StadfesteYtelsesVedtak'],
      ['HJEMSENDE_UTEN_OPPHEVE', 'ToTrinnsForm.Klage.HjemsendUtenOpphev'],
    ] satisfies [Behandlingsresultat['type'], string][])(
      'skal vise korrekt tekst for manuell klagevurdering (5035) med resultat %s',
      (type, forventetId) => {
        expect(finnTekstIderForKlage(AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP, type)).toEqual([forventetId]);
      },
    );

    it('skal vise avvisningstekst ved vurdering av formkrav (5082)', () => {
      expect(finnTekstIderForKlage(AksjonspunktKode.VURDERING_AV_FORMKRAV_KLAGE_NFP, 'KLAGE_AVVIST')).toEqual([
        'ToTrinnsForm.Klage.Avvist',
      ]);
    });

    const finnTekstIderForKlage = (aksjonspunktKode: string, type: Behandlingsresultat['type']) => {
      const behandlingsresultat = {
        id: 1,
        type,
        vedtaksbrevStatus: 'INGEN_VEDTAKSBREV_KLAGEBEHANDLING',
      } satisfies Behandlingsresultat;
      const aksjonspunkt = { ...defaultAksjonspunkt, aksjonspunktKode };

      return getAksjonspunkttekst('FVED', [], erTilbakekreving, aksjonspunkt, behandlingsresultat).map(
        melding => melding.props.id,
      );
    };
  });

  describe('Opptjening', () => {
    it('skal vise opptjeningsaktiviteten for aksjonspunkt 5051', () => {
      const aktivitet = { aktivitetType: 'Arbeid', erEndring: false, godkjent: true };
      const aksjonspunkt = {
        ...defaultAksjonspunkt,
        aksjonspunktKode: AksjonspunktKode.VURDER_PERIODER_MED_OPPTJENING,
        opptjeningAktiviteter: [aktivitet],
      } satisfies TotrinnskontrollAksjonspunkt;

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
      expect(message).toEqual([<OpptjeningTotrinnText key="Arbeid" aktivitet={aktivitet} />]);
    });
  });

  describe('Beregning', () => {
    it.each([
      [true, 'ToTrinnsForm.Beregning.VarigEndring'],
      [false, 'ToTrinnsForm.Beregning.IkkeVarigEndring'],
    ])(
      'skal vise korrekt tekst for aksjonspunkt 5039 når fastsattVarigEndringNæring er %s',
      (fastsattVarigEndringNæring, forventetId) => {
        const aksjonspunkt = {
          ...defaultAksjonspunkt,
          aksjonspunktKode: AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE,
          beregningDto: { fastsattVarigEndringNæring },
        } satisfies TotrinnskontrollAksjonspunkt;

        const message = getAksjonspunkttekst(
          behandlingStatus,
          faktaOmBeregningTilfeller,
          erTilbakekreving,
          aksjonspunkt,
        );
        expect(message[0]!.props.id).toEqual(forventetId);
      },
    );

    it('skal vise korrekt tekst for aksjonspunkt 5058 ATFL i samme org', () => {
      const aksjonspunkt = {
        ...defaultAksjonspunkt,
        aksjonspunktKode: AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN,
        beregningDto: {
          faktaOmBeregningTilfeller: ['VURDER_AT_OG_FL_I_SAMME_ORGANISASJON'],
          fastsattVarigEndringNæring: false,
        },
      } satisfies TotrinnskontrollAksjonspunkt;
      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
      const forventetTekst = 'Vurder om bruker er arbeidstaker og frilanser i samme organisasjon';
      expect(message[0]!).toEqual(<span key={forventetTekst}>{forventetTekst}</span>);
    });

    it('skal vise korrekte tekster for kombinasjon av aksjonspunkt 5058', () => {
      const aksjonspunkt = {
        ...defaultAksjonspunkt,
        aksjonspunktKode: AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN,
        beregningDto: {
          faktaOmBeregningTilfeller: ['VURDER_BESTEBEREGNING', 'VURDER_TIDSBEGRENSET_ARBEIDSFORHOLD'],
          fastsattVarigEndringNæring: false,
        },
      } satisfies TotrinnskontrollAksjonspunkt;
      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
      expect(message).toEqual([
        <span key="Vurder om søker skal ha besteberegning">Vurder om søker skal ha besteberegning</span>,
        <span key="Vurder tidsbegrenset arbeidsforhold">Vurder tidsbegrenset arbeidsforhold</span>,
      ]);
    });
  });
});
