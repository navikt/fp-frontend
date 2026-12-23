import type { ReactElement } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { CheckmarkCircleIcon, DoorOpenIcon, XMarkOctagonIcon } from '@navikt/aksel-icons';
import { BodyShort, Timeline } from '@navikt/ds-react';
import { DateLabel, LabeledValue, PeriodLabel } from '@navikt/ft-ui-komponenter';
import dayjs from 'dayjs';

import type { FastsattOpptjeningAktivitet } from '@navikt/fp-types';
import { usePeriodevalg } from '@navikt/fp-ui-komponenter';

import { lagTidslinjePerioder } from './tidslinjePerioder.tsx';
import { TimeLineData } from './TimeLineData';

const PERIODE_STATUS_IKON_MAP = {
  danger: <XMarkOctagonIcon />,
  success: <CheckmarkCircleIcon />,
  info: <DoorOpenIcon />,
} satisfies Record<string, ReactElement>;

interface Props {
  opptjeningPeriods: FastsattOpptjeningAktivitet[];
  opptjeningFomDate: string;
  opptjeningTomDate: string;
}

export const OpptjeningTimeLineLight = ({ opptjeningPeriods, opptjeningFomDate, opptjeningTomDate }: Props) => {
  const intl = useIntl();

  const sorterteOpptjeningsperioder = opptjeningPeriods.toSorted((a, b) => dayjs(a.fom).diff(dayjs(b.fom)));

  const perioder = lagTidslinjePerioder(sorterteOpptjeningsperioder);

  const { valgtPeriodeIndex, velgPeriode, velgForrigePeriode, velgNestePeriode, lukkPeriode } = usePeriodevalg(
    perioder.length,
  );
  const valgtPeriode = valgtPeriodeIndex === undefined ? undefined : perioder[valgtPeriodeIndex];

  return (
    <>
      <Timeline
        startDate={dayjs(opptjeningFomDate).subtract(1, 'months').toDate()}
        endDate={dayjs(opptjeningTomDate).add(10, 'days').toDate()}
      >
        <Timeline.Pin date={dayjs(opptjeningFomDate).toDate()}>
          <LabeledValue
            size="small"
            label={<FormattedMessage id="OpptjeningTimeLineLight.StartDato" />}
            value={<DateLabel dateString={opptjeningFomDate} />}
          />
        </Timeline.Pin>
        <Timeline.Pin date={dayjs(opptjeningTomDate).toDate()}>
          <LabeledValue
            size="small"
            label={<FormattedMessage id="OpptjeningTimeLineLight.SluttDato" />}
            value={<DateLabel dateString={opptjeningTomDate} />}
          />
        </Timeline.Pin>
        <Timeline.Row label="">
          {perioder.map((periode, index) => (
            <Timeline.Period
              key={periode.start.toDateString()}
              start={periode.start}
              end={periode.end}
              status={periode.status}
              onSelectPeriod={() => velgPeriode(index)}
              isActive={valgtPeriodeIndex === index}
              icon={PERIODE_STATUS_IKON_MAP[periode.status]}
              title={intl.formatMessage({ id: periode.title })}
            >
              <BodyShort size="small">
                <PeriodLabel dateStringFom={periode.start.toDateString()} dateStringTom={periode.end.toDateString()} />
              </BodyShort>
              {periode.status === 'info' && (
                <BodyShort size="small">
                  <FormattedMessage id={periode.title} />
                </BodyShort>
              )}
            </Timeline.Period>
          ))}
        </Timeline.Row>
      </Timeline>
      {valgtPeriode && (
        <TimeLineData
          fastsattOpptjeningAktivitet={valgtPeriode.opptjeningsperiode}
          lukkPeriode={lukkPeriode}
          velgNestePeriode={velgNestePeriode}
          velgForrigePeriode={velgForrigePeriode}
        />
      )}
    </>
  );
};
