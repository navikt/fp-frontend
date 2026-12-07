import { type ReactElement } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { FormattedMessage } from 'react-intl';

import { Button, Dialog, VStack } from '@navikt/ds-react';
import { RhfCheckbox, RhfForm, RhfSelect } from '@navikt/ft-form-hooks';
import { required } from '@navikt/ft-form-validators';

import type {
  BehandlingArsakType,
  BehandlingÅrsakTypeFpTilbake,
  BehandlingOppretting,
  FagsakYtelseType,
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
} from '@navikt/fp-types';
import { sortKodeverkByNavn } from '@navikt/fp-utils';

import styles from './nyBehandlingModal.module.css';

const createOptions = (
  bt: KodeverkMedNavn<'BehandlingType'>,
  enabledBehandlingstyper: KodeverkMedNavn<'BehandlingType'>[],
): ReactElement => {
  const isEnabled = enabledBehandlingstyper.some(b => b.kode === bt.kode);
  return <option key={bt.kode} value={bt.kode} disabled={!isEnabled}>{` ${bt.navn} `}</option>;
};

// TODO Denne inndelinga burde vel flyttast til DB (KODELISTE.EKSTRA_DATA)?
const manuelleRevurderingsArsakerES: BehandlingArsakType[] = [
  'RE-ANNET',
  'RE-LOV',
  'RE-FEFAKTA',
  'RE-RGLF',
  'RE-PRSSL',
];

const manuelleRevurderingsArsakerFP: BehandlingArsakType[] = [
  'RE-BER-GRUN',
  'RE-MDL',
  'RE-OPTJ',
  'RE-FRDLING',
  'RE-INNTK',
  'RE-DØD',
  'RE-SRTB',
  'RE-FRIST',
  'RE-KLAG-U-INNTK',
  'RE-KLAG-M-INNTK',
];

const manuelleRevurderingsArsakerSVP: BehandlingArsakType[] = [
  'RE-KLAG-U-INNTK',
  'RE-KLAG-M-INNTK',
  'RE-END-INNTEKTSMELD',
  'RE-END-FRA-BRUKER',
  'RE-FØDSEL',
  'RE-DØD',
  'RE-ANNET',
  'RE-INNTK',
];

const TilbakekrevingRevurderingArsaker: BehandlingÅrsakTypeFpTilbake[] = [
  'RE_FORELDELSE',
  'RE_VILKÅR',
  'RE_KLAGE_KA',
  'RE_KLAGE_NFP',
  'RE_FEILUTBETALT_BELØP_REDUSERT',
];

const getBehandlingAarsaker = (
  ytelseType: FagsakYtelseType,
  valgtBehandlingType?: string,
  alleRevurderingArsaker?: KodeverkMedNavn<'BehandlingÅrsakType'>[],
  alleTilbakekrevingRevurderingArsaker?: KodeverkMedNavnTilbakekreving<'BehandlingÅrsakType'>[],
): KodeverkMedNavn<'BehandlingÅrsakType'>[] | KodeverkMedNavnTilbakekreving<'BehandlingÅrsakType'>[] => {
  if (alleTilbakekrevingRevurderingArsaker && valgtBehandlingType === 'BT-009') {
    return TilbakekrevingRevurderingArsaker.flatMap(ar => {
      const arsak = alleTilbakekrevingRevurderingArsaker.find(el => el.kode === ar);
      return arsak ? [arsak] : [];
    });
  }

  if (alleRevurderingArsaker && valgtBehandlingType === 'BT-004') {
    const isForeldrepenger = ytelseType === 'FP';
    const isSvangerskap = ytelseType === 'SVP';
    const manuelleRevurderingsArsaker = new Array<BehandlingArsakType>();
    if (isForeldrepenger) {
      manuelleRevurderingsArsaker.push(...manuelleRevurderingsArsakerFP);
    } else if (isSvangerskap) {
      manuelleRevurderingsArsaker.push(...manuelleRevurderingsArsakerSVP);
    } else {
      manuelleRevurderingsArsaker.push(...manuelleRevurderingsArsakerES);
    }

    return alleRevurderingArsaker
      .filter(bat => manuelleRevurderingsArsaker.includes(bat.kode))
      .sort(sortKodeverkByNavn);
  }

  return [];
};

const getBehandlingTyper = (
  behandlingstyper: KodeverkMedNavn<'BehandlingType'>[],
): KodeverkMedNavn<'BehandlingType'>[] => behandlingstyper.toSorted(sortKodeverkByNavn);

const defaultKanTilbakekrevingOpprettes = {
  kanBehandlingOpprettes: false,
  kanRevurderingOpprettes: false,
};

const getEnabledBehandlingstyper = (
  behandlingstyper: KodeverkMedNavn<'BehandlingType'>[],
  behandlingOppretting: BehandlingOppretting[],
  kanTilbakekrevingOpprettes = defaultKanTilbakekrevingOpprettes,
) =>
  behandlingstyper.filter(bt => {
    if (bt.kode === 'BT-007') {
      return kanTilbakekrevingOpprettes.kanBehandlingOpprettes;
    }
    if (bt.kode === 'BT-009') {
      return kanTilbakekrevingOpprettes.kanRevurderingOpprettes;
    }
    return behandlingOppretting.some(bo => bo.behandlingType === bt.kode && bo.kanOppretteBehandling);
  });

export type FormValues = {
  behandlingType?: string;
  nyBehandlingEtterKlage?: boolean;
  behandlingArsakType?: string;
};

interface Props {
  ytelseType: FagsakYtelseType;
  cancelEvent: () => void;
  submitCallback: (
    data: {
      eksternUuid?: string;
      fagsakYtelseType: FagsakYtelseType;
    } & FormValues,
  ) => void;
  behandlingOppretting: BehandlingOppretting[];
  behandlingstyper: KodeverkMedNavn<'BehandlingType'>[];
  tilbakekrevingRevurderingArsaker?: KodeverkMedNavnTilbakekreving<'BehandlingÅrsakType'>[];
  revurderingArsaker?: KodeverkMedNavn<'BehandlingÅrsakType'>[];
  kanTilbakekrevingOpprettes: {
    kanBehandlingOpprettes: boolean;
    kanRevurderingOpprettes: boolean;
  };
  harKlagebehandling: boolean;
  uuidForSistLukkede?: string;
}

/**
 * NyBehandlingModal
 *
 * Denne modalen vises etter at en saksbehandler har valgt opprett ny 1.gangsbehandling i behandlingsmenyen.
 * Ved å trykke på ok skal ny behandling(1.gangsbehandling) av sak opprettes.
 */
export const NyBehandlingModal = ({
  submitCallback,
  cancelEvent,
  behandlingstyper,
  uuidForSistLukkede,
  ytelseType,
  behandlingOppretting,
  kanTilbakekrevingOpprettes,
  revurderingArsaker,
  tilbakekrevingRevurderingArsaker,
  harKlagebehandling,
}: Props) => {
  const formMethods = useForm<FormValues>();

  const valgtBehandlingTypeKode = useWatch({ control: formMethods.control, name: 'behandlingType' });

  const behandlingTyper = getBehandlingTyper(behandlingstyper);
  const enabledBehandlingstyper = getEnabledBehandlingstyper(
    behandlingTyper,
    behandlingOppretting,
    kanTilbakekrevingOpprettes,
  );
  const behandlingArsakTyper = getBehandlingAarsaker(
    ytelseType,
    valgtBehandlingTypeKode,
    revurderingArsaker,
    tilbakekrevingRevurderingArsaker,
  );

  return (
    <Dialog open onOpenChange={cancelEvent}>
      <Dialog.Popup className={styles['modal']}>
        <RhfForm
          formMethods={formMethods}
          onSubmit={values => submitCallback(transformValues(values, uuidForSistLukkede, ytelseType))}
        >
          <Dialog.Header>
            <Dialog.Title>
              <FormattedMessage id="MenyNyBehandlingIndex.OpprettNyForstegangsbehandling" />
            </Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <VStack gap="space-16">
              <RhfSelect
                name="behandlingType"
                control={formMethods.control}
                label={<FormattedMessage id="MenyNyBehandlingIndex.BehandlingType" />}
                hideLabel
                validate={[required]}
                selectValues={behandlingTyper.map(bt => createOptions(bt, enabledBehandlingstyper))}
                className={styles['typeBredde']}
              />
              {valgtBehandlingTypeKode === 'BT-002' && harKlagebehandling && (
                <RhfCheckbox
                  name="nyBehandlingEtterKlage"
                  control={formMethods.control}
                  label={<FormattedMessage id="MenyNyBehandlingIndex.NyBehandlingEtterKlage" />}
                />
              )}
              {behandlingArsakTyper.length > 0 && (
                <RhfSelect
                  name="behandlingArsakType"
                  control={formMethods.control}
                  label={<FormattedMessage id="MenyNyBehandlingIndex.BehandlingArsakType" />}
                  hideLabel
                  validate={[required]}
                  className={styles['arsakBredde']}
                  selectValues={behandlingArsakTyper.map(b => (
                    <option key={b.kode} value={b.kode}>
                      {b.navn}
                    </option>
                  ))}
                />
              )}
            </VStack>
          </Dialog.Body>
          <Dialog.Footer>
            <Button size="small" variant="secondary" onClick={cancelEvent} type="button">
              <FormattedMessage id="MenyNyBehandlingIndex.Avbryt" />
            </Button>
            <Button size="small" variant="primary">
              <FormattedMessage id="MenyNyBehandlingIndex.Ok" />
            </Button>
          </Dialog.Footer>
        </RhfForm>
      </Dialog.Popup>
    </Dialog>
  );
};

const transformValues = (
  values: FormValues,
  eksternUuid: string | undefined,
  fagsakYtelseType: FagsakYtelseType,
): { eksternUuid?: string; fagsakYtelseType: FagsakYtelseType } & FormValues => ({
  behandlingType: values.behandlingType,
  nyBehandlingEtterKlage: values.nyBehandlingEtterKlage,
  behandlingArsakType: values.behandlingArsakType,
  eksternUuid,
  fagsakYtelseType,
});
