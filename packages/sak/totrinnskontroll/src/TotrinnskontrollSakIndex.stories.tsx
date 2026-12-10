import type { Meta, ReactRenderer, StoryObj } from '@storybook/react';
import { action } from 'storybook/actions';
import type { DecoratorFunction } from 'storybook/internal/types';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { alleKodeverk, lagFagsakBehandling, withRouter } from '@navikt/fp-storybook-utils';
import type { TotrinnskontrollAksjonspunkt, TotrinnskontrollSkjermlenkeContext } from '@navikt/fp-types';

import { TotrinnskontrollSakIndex } from './TotrinnskontrollSakIndex';

const LOCATION = {
  key: '1',
  pathname: '',
  search: '',
  state: {},
  hash: '',
};

const DEFAULT_BEHANDLING = lagFagsakBehandling({
  status: 'FVED',
  versjon: 2,
  toTrinnsBehandling: true,
  behandlingsresultat: {
    type: 'KLAGE_YTELSESVEDTAK_STADFESTET',
    id: 1,
    vedtaksbrevStatus: 'INGEN_VEDTAKSBREV',
  },
});

const withDiv: DecoratorFunction<ReactRenderer> = Story => (
  <div
    style={{
      width: '600px',
      margin: '50px',
      padding: '20px',
      backgroundColor: 'var(--ax-bg-default)',
    }}
  >
    <Story />
  </div>
);

const meta = {
  title: 'sak/sak-totrinnskontroll',
  component: TotrinnskontrollSakIndex,
  args: {
    readOnly: false,
    onSubmit: data => {
      action('onSubmit')(data);
      return Promise.resolve();
    },
    location: LOCATION,
    forhandsvisVedtaksbrev: action('forhandsvisVedtaksbrev'),
    createLocationForSkjermlenke: () => LOCATION,
    setBeslutterFormData: () => {},
    alleKodeverk: alleKodeverk,
  },
  decorators: [withRouter, withDiv],
} satisfies Meta<typeof TotrinnskontrollSakIndex>;
export default meta;

type Story = StoryObj<typeof meta>;

const lagTotrinnskontrollContext = (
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

// Første gangs review: backend returnerer totrinnskontrollGodkjent=false som default.
// Radioknappene skal vises uten forhåndsvalg (ingen "Vurder på nytt" forhåndsmarkert).
export const FatterVedtakSomBeslutter: Story = {
  name: 'Fatter vedtak som beslutter',
  args: {
    behandling: {
      ...DEFAULT_BEHANDLING,
      totrinnskontrollÅrsaker: [
        lagTotrinnskontrollContext('FORMKRAV_KLAGE_NFP', [AksjonspunktKode.VURDERING_AV_FORMKRAV_KLAGE_NFP]),
        lagTotrinnskontrollContext('KLAGE_BEH_NFP', [AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP]),
      ],
    },
    readOnly: false,
  },
};

export const FatterVedtakSomSaksbehandler: Story = {
  name: 'Fatter vedtak som ansvarlig saksbehandler',
  args: {
    ...FatterVedtakSomBeslutter.args,
    readOnly: true,
  },
};

// Andre gangs review: beslutter har tidligere sendt tilbake med årsaker.
// Backend returnerer totrinnskontrollGodkjent=false med vurderPaNyttArsaker utfylt.
// "Vurder på nytt" skal vises forhåndsvalgt med tilhørende årsaker.
export const FatterVedtakSomBeslutterEtterRetur: Story = {
  name: 'Fatter vedtak som beslutter etter tidligere retur',
  args: {
    behandling: {
      ...DEFAULT_BEHANDLING,
      totrinnskontrollÅrsaker: [
        lagTotrinnskontrollContext(
          'FORMKRAV_KLAGE_NFP',
          [AksjonspunktKode.VURDERING_AV_FORMKRAV_KLAGE_NFP],
          'VURDER_PÅ_NYTT',
        ),
        lagTotrinnskontrollContext('KLAGE_BEH_NFP', [AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP], 'GODKJENT'),
      ],
    },
    readOnly: false,
  },
};

export const FatterVedtakSomBeslutterMedAllePunkter = {
  name: 'Fatter vedtak som beslutter med alle punkter',
  args: {
    behandling: {
      ...DEFAULT_BEHANDLING,
      totrinnskontrollÅrsaker: [
        lagTotrinnskontrollContext('FAKTA_OM_FOEDSEL', [
          AksjonspunktKode.AUTO_VENT_PÅ_FØDSELREGISTRERING,
          AksjonspunktKode.SJEKK_TERMINBEKREFTELSE,
          AksjonspunktKode.SJEKK_MANGLENDE_FØDSEL,
          AksjonspunktKode.OVERSTYRING_AV_FAKTA_OM_FØDSEL,
        ]),
        lagTotrinnskontrollContext('PUNKT_FOR_FOEDSEL', [
          AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET,
          AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET_FAR_MEDMOR,
        ]),
        lagTotrinnskontrollContext('FAKTA_OM_MEDLEMSKAP', [
          AksjonspunktKode.UTGÅTT_5021,
          AksjonspunktKode.UTGÅTT_5019,
          AksjonspunktKode.UTGÅTT_5020,
          AksjonspunktKode.UTGÅTT_5023,
          AksjonspunktKode.OVERSTYRING_AV_AVKLART_STARTDATO,
          AksjonspunktKode.AVKLAR_DEKNINGSGRAD,
          AksjonspunktKode.OVERSTYRING_AV_DEKNINGSGRAD,
        ]),
        lagTotrinnskontrollContext('PUNKT_FOR_MEDLEMSKAP', [AksjonspunktKode.OVERSTYRING_AV_MEDLEMSKAPSVILKÅRET]),
        lagTotrinnskontrollContext('FAKTA_FOR_OMSORG', [
          AksjonspunktKode.AVKLAR_LØPENDE_OMSORG,
          AksjonspunktKode.MANUELL_KONTROLL_AV_OM_BRUKER_HAR_ALENEOMSORG,
        ]),
        lagTotrinnskontrollContext('FAKTA_OMSORG_OG_RETT', [
          AksjonspunktKode.AVKLAR_FAKTA_ANNEN_FORELDER_HAR_RETT,
          AksjonspunktKode.OVERSTYRING_AV_RETT_OG_OMSORG,
        ]),
        lagTotrinnskontrollContext('FAKTA_FOR_OPPTJENING', [AksjonspunktKode.VURDER_PERIODER_MED_OPPTJENING]),
        lagTotrinnskontrollContext('PUNKT_FOR_OPPTJENING', [AksjonspunktKode.VURDER_OPPTJENINGSVILKÅRET]),
        lagTotrinnskontrollContext('FAKTA_OM_ARBEIDSFORHOLD_INNTEKTSMELDING', [
          AksjonspunktKode.VURDER_ARBEIDSFORHOLD_INNTEKTSMELDING,
        ]),
        lagTotrinnskontrollContext('FAKTA_OM_BEREGNING', [
          AksjonspunktKode.AVKLAR_AKTIVITETER,
          AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSAKTIVITETER,
          AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN,
        ]),
        lagTotrinnskontrollContext('BEREGNING_FORELDREPENGER', [
          AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSGRUNNLAG,
          AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_ARBEIDSTAKER_FRILANS,
          AksjonspunktKode.UTGÅTT_5042,
          AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_TIDSBEGRENSET_ARBEIDSFORHOLD,
          AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_FOR_SN_NY_I_ARBEIDSLIVET,
          AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE,
        ]),
        lagTotrinnskontrollContext('FAKTA_OM_FORDELING', [
          AksjonspunktKode.UTGÅTT_5050,
          AksjonspunktKode.FORDEL_BEREGNINGSGRUNNLAG,
          AksjonspunktKode.VURDER_REFUSJON_BERGRUNN,
        ]),
        lagTotrinnskontrollContext('FAKTA_OM_REFUSJON', [AksjonspunktKode.OVERSTYRING_AV_REFUSJON]),
        lagTotrinnskontrollContext('FAKTA_OM_UTTAK', [
          AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK,
          AksjonspunktKode.FAKTA_UTTAK_GRADERING_UKJENT_AKTIVITET,
          AksjonspunktKode.FAKTA_UTTAK_INGEN_PERIODER,
          AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO,
          AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG,
        ]),
        lagTotrinnskontrollContext('UTTAK', [
          AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER,
          AksjonspunktKode.FASTSETT_UTTAKPERIODER,
          AksjonspunktKode.FASTSETT_UTTAK_STORTINGSREPRESENTANT,
          AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_DØD,
          AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_SØKNADSFRIST,
          AksjonspunktKode.KONTROLLER_REALITETSBEHANDLING_ELLER_KLAGE,
          AksjonspunktKode.UTGÅTT_5069,
          AksjonspunktKode.UTGÅTT_5067,
          AksjonspunktKode.UTGÅTT_5075,
          AksjonspunktKode.UTGÅTT_5078,
          AksjonspunktKode.UTGÅTT_5079,
        ]),
        lagTotrinnskontrollContext('SOEKNADSFRIST', [
          AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRISTVILKÅRET,
          AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRIST,
          AksjonspunktKode.OVERSTYRING_AV_SØKNADSFRISTVILKÅRET,
        ]),
        lagTotrinnskontrollContext('TILKJENT_YTELSE', [
          AksjonspunktKode.AVKLAR_OM_SØKER_HAR_MOTTATT_STØTTE,
          AksjonspunktKode.UTGÅTT_5090,
        ]),
        lagTotrinnskontrollContext('KONTROLL_AV_SAKSOPPLYSNINGER', [AksjonspunktKode.VURDER_FARESIGNALER]),
        lagTotrinnskontrollContext('FORMKRAV_KLAGE_NFP', [AksjonspunktKode.VURDERING_AV_FORMKRAV_KLAGE_NFP]),
        lagTotrinnskontrollContext('KLAGE_BEH_NFP', [AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP]),
        lagTotrinnskontrollContext('VEDTAK', [
          AksjonspunktKode.FORESLÅ_VEDTAK,
          AksjonspunktKode.FORESLÅ_VEDTAK_MANUELT,
        ]),
      ],
    },
    readOnly: false,
  },
} satisfies Story;

export const UtredningSomSaksbehandlerEtterRetur: Story = {
  name: 'Utredning som saksbehandler etter retur',
  args: {
    behandling: {
      ...DEFAULT_BEHANDLING,
      status: 'UTRED',
      totrinnskontrollÅrsaker: [
        lagTotrinnskontrollContext(
          'FORMKRAV_KLAGE_NFP',
          [AksjonspunktKode.VURDERING_AV_FORMKRAV_KLAGE_NFP],
          'VURDER_PÅ_NYTT',
        ),
        lagTotrinnskontrollContext('KLAGE_BEH_NFP', [AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP], 'GODKJENT'),
      ],
    },
    readOnly: true,
  },
};

export const UtredningSomSaksbehandlerMedAllePunkter: Story = {
  name: 'Utredning som saksbehandler med alle punkter',
  args: {
    behandling: {
      ...FatterVedtakSomBeslutterMedAllePunkter.args.behandling,
      status: 'UTRED',
      totrinnskontrollÅrsaker: [
        lagTotrinnskontrollContext(
          'FAKTA_OM_FOEDSEL',
          [
            AksjonspunktKode.AUTO_VENT_PÅ_FØDSELREGISTRERING,
            AksjonspunktKode.SJEKK_TERMINBEKREFTELSE,
            AksjonspunktKode.SJEKK_MANGLENDE_FØDSEL,
            AksjonspunktKode.OVERSTYRING_AV_FAKTA_OM_FØDSEL,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'PUNKT_FOR_FOEDSEL',
          [AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET, AksjonspunktKode.OVERSTYRING_AV_FØDSELSVILKÅRET_FAR_MEDMOR],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'FAKTA_OM_MEDLEMSKAP',
          [
            AksjonspunktKode.UTGÅTT_5021,
            AksjonspunktKode.UTGÅTT_5019,
            AksjonspunktKode.UTGÅTT_5020,
            AksjonspunktKode.UTGÅTT_5023,
            AksjonspunktKode.OVERSTYRING_AV_AVKLART_STARTDATO,
            AksjonspunktKode.AVKLAR_DEKNINGSGRAD,
            AksjonspunktKode.OVERSTYRING_AV_DEKNINGSGRAD,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'PUNKT_FOR_MEDLEMSKAP',
          [AksjonspunktKode.OVERSTYRING_AV_MEDLEMSKAPSVILKÅRET],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'FAKTA_FOR_OMSORG',
          [AksjonspunktKode.AVKLAR_LØPENDE_OMSORG, AksjonspunktKode.MANUELL_KONTROLL_AV_OM_BRUKER_HAR_ALENEOMSORG],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'FAKTA_OMSORG_OG_RETT',
          [AksjonspunktKode.AVKLAR_FAKTA_ANNEN_FORELDER_HAR_RETT, AksjonspunktKode.OVERSTYRING_AV_RETT_OG_OMSORG],
          'VURDER_PÅ_NYTT',
        ),
        lagTotrinnskontrollContext(
          'FAKTA_FOR_OPPTJENING',
          [AksjonspunktKode.VURDER_PERIODER_MED_OPPTJENING],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext('PUNKT_FOR_OPPTJENING', [AksjonspunktKode.VURDER_OPPTJENINGSVILKÅRET], 'GODKJENT'),
        lagTotrinnskontrollContext(
          'FAKTA_OM_ARBEIDSFORHOLD_INNTEKTSMELDING',
          [AksjonspunktKode.VURDER_ARBEIDSFORHOLD_INNTEKTSMELDING],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'FAKTA_OM_BEREGNING',
          [
            AksjonspunktKode.AVKLAR_AKTIVITETER,
            AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSAKTIVITETER,
            AksjonspunktKode.VURDER_FAKTA_FOR_ATFL_SN,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'BEREGNING_FORELDREPENGER',
          [
            AksjonspunktKode.OVERSTYRING_AV_BEREGNINGSGRUNNLAG,
            AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_ARBEIDSTAKER_FRILANS,
            AksjonspunktKode.UTGÅTT_5042,
            AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_TIDSBEGRENSET_ARBEIDSFORHOLD,
            AksjonspunktKode.FASTSETT_BEREGNINGSGRUNNLAG_FOR_SN_NY_I_ARBEIDSLIVET,
            AksjonspunktKode.VURDER_VARIG_ENDRET_ELLER_NYOPPSTARTET_NÆRING_SELVSTENDIG_NÆRINGSDRIVENDE,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'FAKTA_OM_FORDELING',
          [
            AksjonspunktKode.UTGÅTT_5050,
            AksjonspunktKode.FORDEL_BEREGNINGSGRUNNLAG,
            AksjonspunktKode.VURDER_REFUSJON_BERGRUNN,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext('FAKTA_OM_REFUSJON', [AksjonspunktKode.OVERSTYRING_AV_REFUSJON], 'GODKJENT'),
        lagTotrinnskontrollContext(
          'FAKTA_OM_UTTAK',
          [
            AksjonspunktKode.OVERSTYRING_FAKTA_UTTAK,
            AksjonspunktKode.FAKTA_UTTAK_GRADERING_UKJENT_AKTIVITET,
            AksjonspunktKode.FAKTA_UTTAK_INGEN_PERIODER,
            AksjonspunktKode.FAKTA_UTTAK_MANUELT_SATT_STARTDATO_ULIK_SØKNAD_STARTDATO,
            AksjonspunktKode.FAKTA_UTTAK_GRADERING_AKTIVITET_UTEN_BEREGNINGSGRUNNLAG,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'UTTAK',
          [
            AksjonspunktKode.OVERSTYRING_AV_UTTAKPERIODER,
            AksjonspunktKode.FASTSETT_UTTAKPERIODER,
            AksjonspunktKode.FASTSETT_UTTAK_STORTINGSREPRESENTANT,
            AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_DØD,
            AksjonspunktKode.KONTROLLER_OPPLYSNINGER_OM_SØKNADSFRIST,
            AksjonspunktKode.KONTROLLER_REALITETSBEHANDLING_ELLER_KLAGE,
            AksjonspunktKode.UTGÅTT_5069,
            AksjonspunktKode.UTGÅTT_5067,
            AksjonspunktKode.UTGÅTT_5075,
            AksjonspunktKode.UTGÅTT_5078,
            AksjonspunktKode.UTGÅTT_5079,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'SOEKNADSFRIST',
          [
            AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRISTVILKÅRET,
            AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRIST,
            AksjonspunktKode.OVERSTYRING_AV_SØKNADSFRISTVILKÅRET,
          ],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext(
          'TILKJENT_YTELSE',
          [AksjonspunktKode.AVKLAR_OM_SØKER_HAR_MOTTATT_STØTTE, AksjonspunktKode.UTGÅTT_5090],
          'GODKJENT',
        ),
        lagTotrinnskontrollContext('KONTROLL_AV_SAKSOPPLYSNINGER', [AksjonspunktKode.VURDER_FARESIGNALER], 'GODKJENT'),
        lagTotrinnskontrollContext(
          'FORMKRAV_KLAGE_NFP',
          [AksjonspunktKode.VURDERING_AV_FORMKRAV_KLAGE_NFP],
          'VURDER_PÅ_NYTT',
        ),
        lagTotrinnskontrollContext('KLAGE_BEH_NFP', [AksjonspunktKode.MANUELL_VURDERING_AV_KLAGE_NFP], 'GODKJENT'),
        lagTotrinnskontrollContext(
          'VEDTAK',
          [AksjonspunktKode.FORESLÅ_VEDTAK, AksjonspunktKode.FORESLÅ_VEDTAK_MANUELT],
          'GODKJENT',
        ),
      ],
    },
    readOnly: true,
  },
};
