import { render } from '@testing-library/react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { alleKodeverk } from '@navikt/fp-storybook-utils';
import type {
  Behandlingsresultat,
  BehandlingStatus,
  KodeverkMedNavn,
  TotrinnskontrollAksjonspunkt,
} from '@navikt/fp-types';

import { getAksjonspunkttekst } from './aksjonspunktTekstUtleder';

const erTilbakekreving = false;

const behandlingStatus = 'OPPRE' satisfies BehandlingStatus;
const faktaOmBeregningTilfeller = {} as KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];

describe('aksjonspunktTekstUtleder', () => {
  it.each([
    [AksjonspunktKode.AUTO_VENT_PÅ_FØDSELREGISTRERING, 'ToTrinnsForm.Fødsel.VurderSokersRelasjon'],
    [AksjonspunktKode.SJEKK_TERMINBEKREFTELSE, 'ToTrinnsForm.Fødsel.SjekkTerminbekreftelse'],
    [AksjonspunktKode.SJEKK_MANGLENDE_FØDSEL, 'ToTrinnsForm.Fødsel.SjekkManglendeFødsel'],
    [AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET, 'ToTrinnsForm.Fødsel.VilkarOverstyrt'],
    [AksjonspunktKode.AVKLAR_OM_SØKER_HAR_MOTTATT_STØTTE, 'ToTrinnsForm.VurderTidligereUtbetaling'],
    [AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_ARBEIDSTAKER_FRILANS, 'ToTrinnsForm.Beregning.InntektFastsatt'],
    [
      AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_TIDSBEGRENSET_ARBEIDSFORHOLD,
      'ToTrinnsForm.Beregning.InntektFastsatt',
    ],
    [AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRISTVILKÅRET, 'ToTrinnsForm.Soknadsfrist.ManueltVurdert'],
    [AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRIST, 'ToTrinnsForm.Soknadsfrist.ManueltVurdert'],
    [AksjonspunktKode.OVERSTYRING_AV_SØKNADSFRISTVILKÅRET, 'ToTrinnsForm.Soknadsfrist.VilkarOverstyrt'],
    [AksjonspunktKode.UTGÅTT_5021, 'ToTrinnsForm.Medlemskap.VurderGyldigMedlemskap'],
    [AksjonspunktKode.UTGÅTT_5019, 'ToTrinnsForm.Medlemskap.AvklarLovligOpphold'],
    [AksjonspunktKode.UTGÅTT_5020, 'ToTrinnsForm.Medlemskap.VurderSokerBosatt'],
    [AksjonspunktKode.UTGÅTT_5023, 'ToTrinnsForm.Medlemskap.AvklarOppholdsrett'],
    [AksjonspunktKode.OVERSTYRING_AV_MEDLEMSKAPSVILKÅRET, 'ToTrinnsForm.Medlemskap.VilkarOverstyrt'],
    [AksjonspunktKode.OVERSTYRING_AV_REFUSJON, 'ToTrinnsForm.Refusjon.OverstyrtRefusjonskrav'],
    [AksjonspunktKode.OVERSTYRING_AV_FAKTA_OM_FØDSEL, 'ToTrinnsForm.Fødsel.OverstyrFaktaFødsel'],
    [AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET_FAR_MEDMOR, 'ToTrinnsForm.Fødsel.VilkarOverstyrt'],
    [AksjonspunktKode.OVERSTYRING_AV_AVKLART_STARTDATO, 'ToTrinnsForm.Medlemskap.EndretStartdato'],
    [AksjonspunktKode.AVKLAR_DEKNINGSGRAD, 'ToTrinnsForm.Medlemskap.AvklartDekningsgrad'],
    [AksjonspunktKode.OVERSTYRING_AV_DEKNINGSGRAD, 'ToTrinnsForm.Medlemskap.EndretDekningsgrad'],
    [AksjonspunktKode.AVKLAR_LØPENDE_OMSORG, 'ToTrinnsForm.Omsorg.VurderOmsorg'],
    [AksjonspunktKode.MANUELL_KONTROLL_AV_OM_BRUKER_HAR_ALENEOMSORG, 'ToTrinnsForm.Aleneomsorg.VurderAleneomsorg'],
    [AksjonspunktKode.AVKLAR_FAKTA_ANNEN_FORELDER_HAR_RETT, 'ToTrinnsForm.AvklarUttak.AnnenForelderHarRett'],
    [AksjonspunktKode.OVERSTYRING_AV_RETT_OG_OMSORG, 'ToTrinnsForm.AvklarUttak.EndretRettOgOmsorg'],
    [AksjonspunktKode.VURDER_OPPTJENINGSVILKÅRET, 'ToTrinnsForm.Opptjening.VurderOpptjeningsvilkåret'],
    [AksjonspunktKode.VURDER_ARBEIDSFORHOLD_INNTEKTSMELDING, 'ToTrinnsForm.ArbeidOgInntekt.ManueltOpprettet'],
    [AksjonspunktKode.AVKLAR_AKTIVITETER, 'ToTrinnsForm.Beregning.AvklarAktiviteter'],
    [AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSAKTIVITETER, 'ToTrinnsForm.Beregning.OverstyrtBeregningsaktiviteter'],
    [AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSGRUNNLAG, 'ToTrinnsForm.Beregning.OverstyrtBeregningsgrunnlag'],
    [AksjonspunktKode.UTGÅTT_5042, 'ToTrinnsForm.Beregning.InntektFastsatt'],
    [AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_FOR_SN_NY_I_ARBEIDSLIVET, 'ToTrinnsForm.Beregning.InntektFastsatt'],
    [AksjonspunktKode.UTGÅTT_5050, 'ToTrinnsForm.Beregning.GraderingUtenBG'],
    [AksjonspunktKode.FORDEL_BEREGNINGSGRUNNLAG, 'ToTrinnsForm.Beregning.FastsettFordeltBeregningsgrunnlag'],
    [AksjonspunktKode.VURDER_REFUSJON_BERGRUNN, 'ToTrinnsForm.Beregningsgrunnlag.Refusjonsstart'],
    [AksjonspunktKode.FASTSETT_UTTAK_STORTINGSREPRESENTANT, 'ToTrinnsForm.Uttak.Stortinget'],
    [AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_DØD, 'ToTrinnsForm.Uttak.Dod'],
    [AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_SØKNADSFRIST, 'ToTrinnsForm.Uttak.Soknadsfrist'],
    [AksjonspunktKode.KONTROLLER_REALITETSBEHANDLING_ELLER_KLAGE, 'ToTrinnsForm.Uttak.Klage'],
    [AksjonspunktKode.UTGÅTT_5069, 'ToTrinnsForm.Uttak.AnnenpartEØS'],
    [AksjonspunktKode.UTGÅTT_5067, 'ToTrinnsForm.Uttak.TetteStønadsperioder'],
    [AksjonspunktKode.UTGÅTT_5075, 'ToTrinnsForm.Uttak.FordelingStonadsperioder'],
    [AksjonspunktKode.UTGÅTT_5078, 'ToTrinnsForm.Uttak.TilstotendeYtelser.Innvilget'],
    [AksjonspunktKode.UTGÅTT_5079, 'ToTrinnsForm.Uttak.TilstotendeYtelser.Opphort'],
    [AksjonspunktKode.UTGÅTT_5090, 'ToTrinnsForm.TilkjentYtelse.Tilbaketrekk'],
    [AksjonspunktKode.VURDER_FARESIGNALER, 'ToTrinnsForm.Faresignaler.Vurder'],
    [AksjonspunktKode.FORESLÅ_VEDTAK, 'ToTrinnsForm.Vedtak.Fritekstbrev'],
    [AksjonspunktKode.FORESLÅ_VEDTAK_MANUELT, 'ToTrinnsForm.Vedtak.Fritekstbrev'],
  ] satisfies [AksjonspunktKode, string][])('skal vise korrekt tekst for aksjonspunkt %s', (kode, forventetId) => {
    const aksjonspunkt = lagAksjonspunkt(kode);
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
    expect(message[0]!.props.id).toEqual(forventetId);
  });

  describe('varig endring i næring', () => {
    it('skal vise korrekt tekst for aksjonspunkt 5039 varig endring', () => {
      const aksjonspunkt = lagAksjonspunkt(
        AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE,
        { beregningDto: { fastsattVarigEndringNæring: true } },
      );
      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.Beregning.VarigEndring');
    });
    it('skal vise korrekt tekst for aksjonspunkt 5039 ikkje varig endring', () => {
      const aksjonspunkt = lagAksjonspunkt(
        AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE,
        {
          beregningDto: {
            fastsattVarigEndringNæring: false,
          },
        },
      );
      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.Beregning.IkkeVarigEndring');
    });
  });

  describe('uttaksperioder', () => {
    it('skal vise korrekt tekst for aksjonspunkt 6008 slettet', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER, {
        beregningDto: { fastsattVarigEndringNæring: false, faktaOmBeregningTilfeller: [] },
        uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring: 'SLETTET' }],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeSlettet');
    });
    it('skal vise korrekt tekst for aksjonspunkt 5071 slettet', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.FASTSETT_UTTAKPERIODER, {
        uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring: 'SLETTET' }],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeSlettet');
    });

    it('skal vise korrekt tekst for aksjonspunkt 6008 lagt til', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER, {
        beregningDto: { fastsattVarigEndringNæring: false },
        uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring: 'LAGT_TIL' }],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeLagtTil');
    });
    it('skal vise korrekt tekst for aksjonspunkt 5071 lagt til', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.FASTSETT_UTTAKPERIODER, {
        beregningDto: { fastsattVarigEndringNæring: false },
        uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring: 'LAGT_TIL' }],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeLagtTil');
    });

    it('skal vise korrekt tekst for aksjonspunkt 6008 endret', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER, {
        beregningDto: { fastsattVarigEndringNæring: false },
        uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring: 'ENDRET' }],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.EndreUttak.PeriodeEndret');
    });
    it('skal vise innledende tekst og endret periode for aksjonspunkt 6065', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK, {
        uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring: 'ENDRET' }],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.EndretAvSaksbehandler');
      expect(message[1]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeEndret');
    });
    it('skal vise innledende tekst uten perioder for aksjonspunkt 6065', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK, {
        uttakPerioder: [],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message).toHaveLength(1);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.EndretAvSaksbehandler');
    });
    it('skal vise korrekt tekst for aksjonspunkt 5071 endret', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.FASTSETT_UTTAKPERIODER, {
        beregningDto: { fastsattVarigEndringNæring: false },
        uttakPerioder: [{ fom: '2024-05-01', tom: '2025-01-20', typeEndring: 'ENDRET' }],
      });

      const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.ManueltFastsattUttak.PeriodeEndret');
    });
  });

  describe('klage', () => {
    const behandlingStatusFVED = 'FVED' satisfies BehandlingStatus;

    it('skal vise korrekt tekst for aksjonspunkt 5035 medhold', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP);
      const behandlingsresultat = {
        id: 1,
        type: 'KLAGE_MEDHOLD',
        vedtaksbrevStatus: 'INGEN_VEDTAKSBREV_KLAGEBEHANDLING',
      } satisfies Behandlingsresultat;
      const message = getAksjonspunkttekst(behandlingStatusFVED, [], false, behandlingsresultat)(aksjonspunkt);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.Klage.OmgjortTilGunst');
    });

    type KlageAvslagTestCase = {
      beskrivelse: string;
      type: Behandlingsresultat['type'];
      faktaOmBeregningTilfeller: KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];
      forventetId: string;
    };

    it.each([
      {
        beskrivelse: 'ytelsesvedtak opphevet',
        type: 'KLAGE_YTELSESVEDTAK_OPPHEVET',
        faktaOmBeregningTilfeller,
        forventetId: 'ToTrinnsForm.Klage.OppheveYtelsesVedtak',
      },
      {
        beskrivelse: 'klage avvist',
        type: 'KLAGE_AVVIST',
        faktaOmBeregningTilfeller: [],
        forventetId: 'ToTrinnsForm.Klage.Avvist',
      },
      {
        beskrivelse: 'ikke fastsatt',
        type: 'KLAGE_YTELSESVEDTAK_STADFESTET',
        faktaOmBeregningTilfeller: [],
        forventetId: 'ToTrinnsForm.Klage.StadfesteYtelsesVedtak',
      },
    ] satisfies KlageAvslagTestCase[])(
      'skal vise korrekt tekst for aksjonspunkt 5035 avslag $beskrivelse',
      ({ type, faktaOmBeregningTilfeller: tilfeller, forventetId }) => {
        const behandlingsresultat = {
          id: 1,
          type,
          vedtaksbrevStatus: 'INGEN_VEDTAKSBREV_KLAGEBEHANDLING',
        } satisfies Behandlingsresultat;
        const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP);
        const message = getAksjonspunkttekst(behandlingStatusFVED, tilfeller, false, behandlingsresultat)(aksjonspunkt);
        expect(message[0]!.props.id).toEqual(forventetId);
      },
    );
  });

  describe('fakta om beregning', () => {
    it('skal vise korrekt tekst for aksjonspunkt 5058 vurder tidsbegrenset', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN, {
        beregningDto: {
          faktaOmBeregningTilfeller: ['VURDER_TIDSBEGRENSET_ARBEIDSFORHOLD'],
          fastsattVarigEndringNæring: false,
        },
      });
      const message = getAksjonspunkttekst(
        behandlingStatus,
        alleKodeverk['FaktaOmBeregningTilfelle'],
        erTilbakekreving,
      )(aksjonspunkt);
      expect(render(message[0]).container).toHaveTextContent('Vurder tidsbegrenset arbeidsforhold');
    });

    it('skal vise korrekt tekst for aksjonspunkt 5058 ATFL i samme org', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN, {
        beregningDto: {
          faktaOmBeregningTilfeller: ['VURDER_AT_OG_FL_I_SAMME_ORGANISASJON'],
          fastsattVarigEndringNæring: false,
        },
      });
      const message = getAksjonspunkttekst(
        behandlingStatus,
        alleKodeverk['FaktaOmBeregningTilfelle'],
        erTilbakekreving,
      )(aksjonspunkt);
      expect(render(message[0]).container).toHaveTextContent(
        'Vurder om bruker er arbeidstaker og frilanser i samme organisasjon',
      );
    });

    it('skal vise korrekte tekster for kombinasjon av aksjonspunkt 5058', () => {
      const aksjonspunkt = lagAksjonspunkt(AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN, {
        beregningDto: {
          faktaOmBeregningTilfeller: ['VURDER_BESTEBEREGNING', 'VURDER_TIDSBEGRENSET_ARBEIDSFORHOLD'],
          fastsattVarigEndringNæring: false,
        },
      });
      const message = getAksjonspunkttekst(
        behandlingStatus,
        alleKodeverk['FaktaOmBeregningTilfelle'],
        erTilbakekreving,
      )(aksjonspunkt);
      expect(render(message[0]).container).toHaveTextContent('Vurder om søker skal ha besteberegning');
      expect(render(message[1]).container).toHaveTextContent('Vurder tidsbegrenset arbeidsforhold');
    });
  });
});

const lagAksjonspunkt = (
  aksjonspunktKode: AksjonspunktKode,
  overrides: Partial<Omit<TotrinnskontrollAksjonspunkt, 'aksjonspunktKode'>> = {},
): TotrinnskontrollAksjonspunkt => ({
  opptjeningAktiviteter: [],
  besluttersBegrunnelse: 'begrunnelse',
  totrinnskontrollGodkjent: false,
  beregningDto: { fastsattVarigEndringNæring: false, faktaOmBeregningTilfeller: [] },
  vurderPaNyttArsaker: [],
  uttakPerioder: [],
  ...overrides,
  aksjonspunktKode,
});
