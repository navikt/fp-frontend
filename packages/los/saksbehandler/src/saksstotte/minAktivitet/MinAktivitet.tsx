import { useId, useState } from 'react';
import { FormattedMessage } from 'react-intl';

import { BarChartIcon, ChevronDownIcon, ChevronUpIcon } from '@navikt/aksel-icons';
import { BodyShort, Heading, HStack, VStack } from '@navikt/ds-react';

import type { LosSaksbehandlerMessageId } from '../../../i18n/messageIds';

import styles from './minAktivitet.module.css';

export type MinAktivitetTall = {
  ferdigbehandletUtenTotrinn: number;
  ferdigbehandletMedTotrinn: number;
  venterPåBeslutter: number;
  returnertFraBeslutter: number;
  /** Kun satt når saksbehandler også har beslutterrolle */
  besluttet?: number;
  returnertSomBeslutter?: number;
  påVent: number;
};

interface Props {
  tall: MinAktivitetTall;
  startÅpen?: boolean;
}

export const MinAktivitet = ({ tall, startÅpen = false }: Props) => {
  const [åpen, setÅpen] = useState(startÅpen);
  const [visDetaljer, setVisDetaljer] = useState(false);
  const panelId = useId();
  const utenTotrinnId = useId();
  const medTotrinnId = useId();

  return (
    <VStack gap="space-12">
      <Heading size="xsmall" level="2">
        <button
          type="button"
          className={styles['panelKnapp']}
          aria-expanded={åpen}
          aria-controls={panelId}
          onClick={() => setÅpen(!åpen)}
        >
          <HStack gap="space-8" align="center">
            <div className={styles['iconBackground']}>
              <BarChartIcon aria-hidden className={styles['headerIcon']} />
            </div>
            <FormattedMessage id="MinAktivitet.Tittel" />
            {åpen ? (
              <ChevronUpIcon aria-hidden className={styles['chevron']} />
            ) : (
              <ChevronDownIcon aria-hidden className={styles['chevron']} />
            )}
          </HStack>
        </button>
      </Heading>
      <dl id={panelId} hidden={!åpen} className={styles['liste']}>
        <div className={`${styles['rad']} ${styles['klikkbar']}`}>
          <dt>
            <button
              type="button"
              className={styles['ekspander']}
              aria-expanded={visDetaljer}
              aria-controls={`${utenTotrinnId} ${medTotrinnId}`}
              onClick={() => setVisDetaljer(!visDetaljer)}
            >
              <BodyShort as="span" textColor="subtle">
                <FormattedMessage id="MinAktivitet.Ferdigbehandlet" />
              </BodyShort>
              {visDetaljer ? (
                <ChevronUpIcon aria-hidden className={styles['chevron']} />
              ) : (
                <ChevronDownIcon aria-hidden className={styles['chevron']} />
              )}
            </button>
          </dt>
          <Verdi verdi={tall.ferdigbehandletUtenTotrinn + tall.ferdigbehandletMedTotrinn} />
        </div>
        <Rad
          radId={utenTotrinnId}
          id="MinAktivitet.UtenTotrinn"
          verdi={tall.ferdigbehandletUtenTotrinn}
          detalj
          skjult={!visDetaljer}
        />
        <Rad
          radId={medTotrinnId}
          id="MinAktivitet.MedTotrinn"
          verdi={tall.ferdigbehandletMedTotrinn}
          detalj
          skjult={!visDetaljer}
        />
        {tall.besluttet !== undefined && <Rad id="MinAktivitet.Besluttet" verdi={tall.besluttet} />}
        {tall.returnertSomBeslutter !== undefined && (
          <Rad id="MinAktivitet.ReturnertSomBeslutter" verdi={tall.returnertSomBeslutter} />
        )}
        <Rad id="MinAktivitet.PåVent" verdi={tall.påVent} />
        <Rad id="MinAktivitet.VenterPåBeslutter" verdi={tall.venterPåBeslutter} />
        <Rad id="MinAktivitet.ReturnertFraBeslutter" verdi={tall.returnertFraBeslutter} />
      </dl>
    </VStack>
  );
};

const Rad = ({
  id,
  verdi,
  detalj = false,
  radId,
  skjult = false,
}: {
  id: LosSaksbehandlerMessageId;
  verdi: number;
  detalj?: boolean;
  radId?: string;
  skjult?: boolean;
}) => (
  <div id={radId} hidden={skjult} className={`${styles['rad']} ${detalj ? styles['detalj'] : ''}`}>
    <BodyShort as="dt" textColor="subtle">
      <FormattedMessage id={id} />
    </BodyShort>
    <Verdi verdi={verdi} detalj={detalj} />
  </div>
);

const Verdi = ({ verdi, detalj = false }: { verdi: number; detalj?: boolean }) => (
  <BodyShort as="dd" weight={detalj ? 'regular' : 'semibold'} className={styles['verdi']}>
    {verdi}
  </BodyShort>
);
