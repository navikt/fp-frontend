import { FormattedMessage } from 'react-intl';

import { CheckmarkIcon, DoorOpenIcon, XMarkIcon } from '@navikt/aksel-icons';
import { BodyShort, HStack } from '@navikt/ds-react';
import { PeriodLabel } from '@navikt/ft-ui-komponenter';

import type { FastsattOpptjeningAktivitet } from '@navikt/fp-types';
import { Periodedetaljer } from '@navikt/fp-ui-komponenter';

import { getStatus, getTitle } from './tidslinjePerioder';

const STATUSIKON = {
  success: <CheckmarkIcon aria-hidden color="var(--ax-text-success-decoration)" fontSize="1.5rem" />,
  danger: <XMarkIcon aria-hidden color="var(--ax-text-danger-decoration)" fontSize="1.5rem" />,
  info: <DoorOpenIcon aria-hidden color="var(--ax-text-info-decoration)" fontSize="1.5rem" />,
};

interface Props {
  fastsattOpptjeningAktivitet: FastsattOpptjeningAktivitet;
  lukkPeriode: () => void;
  velgNestePeriode: () => void;
  velgForrigePeriode: () => void;
}

export const TimeLineData = ({
  fastsattOpptjeningAktivitet: { klasse, fom, tom },
  lukkPeriode,
  velgNestePeriode,
  velgForrigePeriode,
}: Props) => (
  <Periodedetaljer
    overskrift={<FormattedMessage id="OpptjeningVilkarView.DetailsForSelectedPeriod" />}
    lukkPeriode={lukkPeriode}
    velgNestePeriode={velgNestePeriode}
    velgForrigePeriode={velgForrigePeriode}
  >
    <BodyShort size="small">
      <PeriodLabel dateStringFom={fom} dateStringTom={tom} />
    </BodyShort>
    <HStack gap="space-4" align="center">
      {STATUSIKON[getStatus(klasse)]}
      <BodyShort size="small">
        <FormattedMessage id={getTitle(klasse)} />
      </BodyShort>
    </HStack>
  </Periodedetaljer>
);
