import { RawIntlProvider } from 'react-intl';
import { type Location } from 'react-router';

import { createIntl } from '@navikt/ft-utils';

import type {
  AlleKodeverk,
  AlleKodeverkTilbakekreving,
  FagsakBehandlingDto,
  SkjermlenkeType,
  SkjermlenkeTypeFpTilbake,
} from '@navikt/fp-types';

import { getAksjonspunkttekst } from './components/aksjonspunktTekster/aksjonspunktTekstUtleder.tsx';
import { type ApData, TotrinnskontrollBeslutterForm } from './components/TotrinnskontrollBeslutterForm';
import { TotrinnskontrollSaksbehandlerPanel } from './components/TotrinnskontrollSaksbehandlerPanel';
import type { FormValues } from './types/formValues';

import messages from '../i18n/nb_NO.json';

const intl = createIntl(messages);

interface Props {
  behandling: FagsakBehandlingDto;
  location: Location;
  alleKodeverk: AlleKodeverk | AlleKodeverkTilbakekreving;
  readOnly: boolean;
  onSubmit: (data: ApData) => Promise<void>;
  forhandsvisVedtaksbrev: () => void;
  createLocationForSkjermlenke: (
    behandlingLocation: Location,
    skjermlenkeCode: SkjermlenkeType | SkjermlenkeTypeFpTilbake,
  ) => Location | undefined;
  beslutterFormData?: FormValues;
  setBeslutterFormData: (data?: FormValues) => void;
}

export const TotrinnskontrollSakIndex = ({
  behandling,
  location,
  readOnly,
  onSubmit,
  forhandsvisVedtaksbrev,
  alleKodeverk,
  createLocationForSkjermlenke,
  beslutterFormData,
  setBeslutterFormData,
}: Props) => {
  const erTilbakekreving = 'BT-007' === behandling.type || 'BT-009' === behandling.type;
  const erBehandlingEtterKlage = behandling.behandlingÅrsaker.some(
    ({ behandlingArsakType }) =>
      behandlingArsakType === 'ETTER_KLAGE' ||
      behandlingArsakType === 'RE-KLAG-U-INNTK' ||
      behandlingArsakType === 'RE-KLAG-M-INNTK',
  );

  const sorterteTotrinnskontrollSkjermlenkeContext = erTilbakekreving
    ? behandling.totrinnskontrollÅrsaker.toSorted((a, b) => a.skjermlenkeType.localeCompare(b.skjermlenkeType))
    : behandling.totrinnskontrollÅrsaker;

  const lagLenke = (skjermlenkeCode: SkjermlenkeType | SkjermlenkeTypeFpTilbake): Location | undefined =>
    createLocationForSkjermlenke(location, skjermlenkeCode);

  const erStatusFatterVedtak = behandling.status === 'FVED';
  const skjermlenkeTyper = alleKodeverk['SkjermlenkeType'];
  const vurderArsaker = alleKodeverk['VurderÅrsak'];

  const getAksjonspunkttekstFn = getAksjonspunkttekst(
    behandling.status,
    finnFaktaOmBeregningTilfeller(alleKodeverk),
    erTilbakekreving,
    behandling.behandlingsresultat,
  );

  return (
    <RawIntlProvider value={intl}>
      <div className="px-4 pt-4">
        {erStatusFatterVedtak && (
          <TotrinnskontrollBeslutterForm
            behandling={behandling}
            totrinnskontrollSkjermlenkeContext={sorterteTotrinnskontrollSkjermlenkeContext}
            readOnly={readOnly}
            onSubmit={onSubmit}
            forhandsvisVedtaksbrev={forhandsvisVedtaksbrev}
            skjermlenkeTyper={skjermlenkeTyper}
            erBehandlingEtterKlage={erBehandlingEtterKlage}
            erTilbakekreving={erTilbakekreving}
            lagLenke={lagLenke}
            beslutterFormData={beslutterFormData}
            setBeslutterFormData={setBeslutterFormData}
            getAksjonspunkttekstFn={getAksjonspunkttekstFn}
          />
        )}
        {!erStatusFatterVedtak && (
          <TotrinnskontrollSaksbehandlerPanel
            totrinnskontrollSkjermlenkeContext={sorterteTotrinnskontrollSkjermlenkeContext}
            skjermlenkeTyper={skjermlenkeTyper}
            vurderArsaker={vurderArsaker}
            lagLenke={lagLenke}
            getAksjonspunkttekstFn={getAksjonspunkttekstFn}
          />
        )}
      </div>
    </RawIntlProvider>
  );
};

const finnFaktaOmBeregningTilfeller = (alleKodeverk: AlleKodeverk | AlleKodeverkTilbakekreving) =>
  'FaktaOmBeregningTilfelle' in alleKodeverk ? alleKodeverk['FaktaOmBeregningTilfelle'] : [];
