import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import type {
  Behandlingsresultat,
  BehandlingStatus,
  FaktaOmBeregningTilfelle,
  KodeverkMedNavn,
  TotrinnskontrollAksjonspunkt,
  UttakPeriodeEndring,
} from '@navikt/fp-types';

import { getAksjonspunkttekst } from './aksjonspunktTekstUtleder';

const behandlingStatusFVED = 'FVED' satisfies BehandlingStatus;

const erTilbakekreving = false;

const behandlingStatus = 'OPPRE' satisfies BehandlingStatus;
const faktaOmBeregningTilfeller = {} as KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];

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
  it.each([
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
    const aksjonspunkt = { ...defaultAksjonspunkt, aksjonspunktKode: kode };
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]?.props.id).toBe(forventetId);
  });

  it.each(['FVED', 'UTRED'] satisfies BehandlingStatus[])(
    'skal vise korrekt tekst for aksjonspunkt 6020 med behandlingsstatus %s',
    status => {
      const aksjonspunkt = {
        ...defaultAksjonspunkt,
        aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_REFUSJON,
      } satisfies TotrinnskontrollAksjonspunkt;

      const message = getAksjonspunkttekst(status, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);

      expect(message).toHaveLength(1);
      expect(message[0]!.props.id).toEqual('ToTrinnsForm.Refusjon.OverstyrtRefusjonskrav');
    },
  );

  it('skal vise korrekt tekst for aksjonspunkt 7002', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.AUTO_VENT_PÅ_FØDSELREGISTRERING,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Fødsel.VurderSokersRelasjon');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5001', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.SJEKK_TERMINBEKREFTELSE,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Fødsel.SjekkTerminbekreftelse');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5027', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.SJEKK_MANGLENDE_FØDSEL,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Fødsel.SjekkManglendeFødsel');
  });
  it('skal vise korrekt tekst for aksjonspunkt 6003', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Fødsel.VilkarOverstyrt');
  });

  it('skal vise korrekt tekst for aksjonspunkt 5031', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.AVKLAR_OM_SØKER_HAR_MOTTATT_STØTTE,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.VurderTidligereUtbetaling');
  });

  it('skal vise korrekt tekst for aksjonspunkt 5038', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_ARBEIDSTAKER_FRILANS,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Beregning.InntektFastsatt');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5047', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_TIDSBEGRENSET_ARBEIDSFORHOLD,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Beregning.InntektFastsatt');
  });

  it('skal vise korrekt tekst for aksjonspunkt 5007', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRISTVILKÅRET,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Soknadsfrist.ManueltVurdert');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5043', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRIST,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Soknadsfrist.ManueltVurdert');
  });
  it('skal vise korrekt tekst for aksjonspunkt 6006', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_SØKNADSFRISTVILKÅRET,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Soknadsfrist.VilkarOverstyrt');
  });

  it('skal vise korrekt tekst for aksjonspunkt 5021', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.UTGÅTT_5021,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Medlemskap.VurderGyldigMedlemskap');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5019', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.UTGÅTT_5019,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Medlemskap.AvklarLovligOpphold');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5020', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.UTGÅTT_5020,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Medlemskap.VurderSokerBosatt');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5023', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.UTGÅTT_5023,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Medlemskap.AvklarOppholdsrett');
  });
  it('skal vise korrekt tekst for aksjonspunkt 6005', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_MEDLEMSKAPSVILKÅRET,
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Medlemskap.VilkarOverstyrt');
  });

  it('skal vise korrekt tekst for aksjonspunkt 5039 varig endring', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE,
      beregningDto: {
        fastsattVarigEndringNæring: true,
      },
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Beregning.VarigEndring');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5039 ikkje varig endring', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE,

      beregningDto: {
        fastsattVarigEndringNæring: false,
      },
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Beregning.IkkeVarigEndring');
  });

  it('skal vise korrekt tekst for aksjonspunkt 6008 slettet', () => {
    const uttakPeriode = {
      fom: '2024-05-01',
      tom: '2025-01-20',
      typeEndring: 'SLETTET',
    } satisfies UttakPeriodeEndring;
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER,
      beregningDto: { fastsattVarigEndringNæring: false, faktaOmBeregningTilfeller: [] },
      uttakPerioder: [uttakPeriode],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeSlettet');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5071 slettet', () => {
    const uttakPeriode = {
      fom: '2024-05-01',
      tom: '2025-01-20',
      typeEndring: 'SLETTET',
    } satisfies UttakPeriodeEndring;
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.FASTSETT_UTTAKPERIODER,
      uttakPerioder: [uttakPeriode],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeSlettet');
  });

  it('skal vise korrekt tekst for aksjonspunkt 6008 lagt til', () => {
    const uttakPeriode = {
      fom: '2024-05-01',
      tom: '2025-01-20',
      typeEndring: 'LAGT_TIL',
    } satisfies UttakPeriodeEndring;
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER,

      beregningDto: {
        fastsattVarigEndringNæring: false,
      },
      uttakPerioder: [uttakPeriode],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeLagtTil');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5071 lagt til', () => {
    const uttakPeriode = {
      fom: '2024-05-01',
      tom: '2025-01-20',
      typeEndring: 'LAGT_TIL',
    } satisfies UttakPeriodeEndring;
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.FASTSETT_UTTAKPERIODER,

      beregningDto: {
        fastsattVarigEndringNæring: false,
      },
      uttakPerioder: [uttakPeriode],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeLagtTil');
  });

  it('skal vise korrekt tekst for aksjonspunkt 6008 endret', () => {
    const uttakPeriode = {
      fom: '2024-05-01',
      tom: '2025-01-20',
      typeEndring: 'ENDRET',
    } satisfies UttakPeriodeEndring;
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER,

      beregningDto: {
        fastsattVarigEndringNæring: false,
      },
      uttakPerioder: [uttakPeriode],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.EndreUttak.PeriodeEndret');
  });
  it('skal vise innledende tekst og endret periode for aksjonspunkt 6065', () => {
    const uttakPeriode = {
      fom: '2024-05-01',
      tom: '2025-01-20',
      typeEndring: 'ENDRET',
    } satisfies UttakPeriodeEndring;
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK,
      uttakPerioder: [uttakPeriode],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.EndretAvSaksbehandler');
    expect(message[1]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.PeriodeEndret');
  });
  it('skal vise innledende tekst uten perioder for aksjonspunkt 6065', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK,
      uttakPerioder: [],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message).toHaveLength(1);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.AvklarUttak.EndretAvSaksbehandler');
  });
  it('skal vise korrekt tekst for aksjonspunkt 5071 endret', () => {
    const uttakPeriode = {
      fom: '2024-05-01',
      tom: '2025-01-20',
      typeEndring: 'ENDRET',
    } satisfies UttakPeriodeEndring;
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.FASTSETT_UTTAKPERIODER,

      beregningDto: {
        fastsattVarigEndringNæring: false,
      },
      uttakPerioder: [uttakPeriode],
    } satisfies TotrinnskontrollAksjonspunkt;

    const message = getAksjonspunkttekst(behandlingStatus, faktaOmBeregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.ManueltFastsattUttak.PeriodeEndret');
  });

  // Klage
  // Klage medhold
  it('skal vise korrekt tekst for aksjonspunkt 5035 medhold', () => {
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP,
    } satisfies TotrinnskontrollAksjonspunkt;
    const behandlingsresultat = {
      id: 1,
      type: 'KLAGE_MEDHOLD',
      vedtaksbrevStatus: 'INGEN_VEDTAKSBREV_KLAGEBEHANDLING',
    } satisfies Behandlingsresultat;
    const message = getAksjonspunkttekst(behandlingStatusFVED, [], false, aksjonspunkt, behandlingsresultat);
    expect(message[0]!.props.id).toEqual('ToTrinnsForm.Klage.OmgjortTilGunst');
  });
  // Klage avslag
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
      const aksjonspunkt = {
        ...defaultAksjonspunkt,
        aksjonspunktKode: AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP,
      } satisfies TotrinnskontrollAksjonspunkt;
      const message = getAksjonspunkttekst(behandlingStatusFVED, tilfeller, false, aksjonspunkt, behandlingsresultat);
      expect(message[0]!.props.id).toEqual(forventetId);
    },
  );

  it('skal vise korrekt tekst for aksjonspunkt 5058 vurder tidsbegrenset', () => {
    const beregningTilfeller = [
      {
        kode: 'VURDER_TIDSBEGRENSET_ARBEIDSFORHOLD',
        navn: 'Vurder tidsbegrenset arbeidsforhold',
      },
    ] satisfies KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN,
      beregningDto: {
        faktaOmBeregningTilfeller: ['VURDER_TIDSBEGRENSET_ARBEIDSFORHOLD'],
        fastsattVarigEndringNæring: false,
      },
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, beregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!).toEqual(
      <span key="Vurder tidsbegrenset arbeidsforhold">Vurder tidsbegrenset arbeidsforhold</span>,
    );
  });
  it('skal vise korrekt tekst for aksjonspunkt 5058 ATFL i samme org', () => {
    const beregningTilfeller = [
      {
        kode: 'VURDER_AT_OG_FL_I_SAMME_ORGANISASJON',
        navn: 'Vurder at og fl',
      },
    ] satisfies KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];
    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN,
      beregningDto: {
        faktaOmBeregningTilfeller: ['VURDER_AT_OG_FL_I_SAMME_ORGANISASJON'],
        fastsattVarigEndringNæring: false,
      },
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, beregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!).toEqual(<span key="Vurder at og fl">Vurder at og fl</span>);
  });
  it('skal vise korrekte tekster for kombinasjon av aksjonspunkt 5058', () => {
    const beregningTilfeller = [
      {
        kode: 'VURDER_BESTEBEREGNING' satisfies FaktaOmBeregningTilfelle,
        navn: 'Vurder besteberegning',
      },
      {
        kode: 'VURDER_TIDSBEGRENSET_ARBEIDSFORHOLD' satisfies FaktaOmBeregningTilfelle,
        navn: 'Vurder tidsbegrenset arbeidsforhold',
      },
    ] satisfies KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];

    const aksjonspunkt = {
      ...defaultAksjonspunkt,
      aksjonspunktKode: AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN,
      beregningDto: {
        faktaOmBeregningTilfeller: ['VURDER_BESTEBEREGNING', 'VURDER_TIDSBEGRENSET_ARBEIDSFORHOLD'],
        fastsattVarigEndringNæring: false,
      },
    } satisfies TotrinnskontrollAksjonspunkt;
    const message = getAksjonspunkttekst(behandlingStatus, beregningTilfeller, erTilbakekreving, aksjonspunkt);
    expect(message[0]!).toEqual(<span key="Vurder besteberegning">Vurder besteberegning</span>);
    expect(message[1]!).toEqual(
      <span key="Vurder tidsbegrenset arbeidsforhold">Vurder tidsbegrenset arbeidsforhold</span>,
    );
  });
});
