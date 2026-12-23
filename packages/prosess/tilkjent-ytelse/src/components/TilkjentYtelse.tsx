import { FormattedMessage, useIntl } from 'react-intl';

import { CheckmarkCircleIcon, PercentIcon } from '@navikt/aksel-icons';
import { BodyShort, HStack, Timeline, VStack } from '@navikt/ds-react';
import { BeløpLabel, DateLabel, GenderIcon, LabeledValue, PeriodLabel, useTidslinje } from '@navikt/ft-ui-komponenter';
import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import dayjs from 'dayjs';

import {
  type AlleKodeverk,
  type ArbeidsgiverOpplysningerPerId,
  type BeregningsresultatPeriode,
  type Fagsak,
  type FamilieHendelse,
  type RelasjonsRolleType,
} from '@navikt/fp-types';
import { usePeriodevalg } from '@navikt/fp-ui-komponenter';

import { erAlleAndelerAvslått } from '../utils/tilkjentYtelseUtils';
import { TilkjentYtelseTimelineData } from './TilkjentYtelseTimelineData';

import type messages from '../../i18n/nb_NO.json';

type Periode = {
  id: number;
  start: Date;
  end: Date;
  erGradert: boolean;
  periode: BeregningsresultatPeriode;
};

interface Props {
  beregningsresultatPeriode?: BeregningsresultatPeriode[];
  søknadsdato: string;
  familieHendelse: FamilieHendelse;
  alleKodeverk: AlleKodeverk;
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
  fagsak: Fagsak;
}

/**
 * TilkjentYtelse
 *
 * Masserer data og populerer felten samt formatterar tidslinjen for tilkjent ytelse
 */
export const TilkjentYtelse = ({
  beregningsresultatPeriode,
  søknadsdato,
  familieHendelse,
  alleKodeverk,
  arbeidsgiverOpplysningerPerId,
  fagsak,
}: Props) => {
  const intl = useIntl();
  const perioder = formatPerioder(beregningsresultatPeriode);
  const { valgtPeriodeIndex, velgPeriode, velgForrigePeriode, velgNestePeriode, lukkPeriode } = usePeriodevalg(
    perioder.length,
  );
  const valgtPeriode = valgtPeriodeIndex === undefined ? undefined : perioder[valgtPeriodeIndex];
  const { timelineProps, controllerElement } = useTidslinje({
    perioder: perioder.map(periode => ({
      fom: dayjs(periode.start).format(ISO_DATE_FORMAT),
      // Zoomvinduet skal omfatte hele sluttdagen, også ved månedsskifte.
      tom: dayjs(periode.periode.tom).add(1, 'day').format(ISO_DATE_FORMAT),
    })),
  });
  const startDato = dayjs(timelineProps.startDate);

  const familiehendelseData = getFamiliehendelseData(familieHendelse);

  return (
    <VStack gap="space-16">
      <Timeline {...timelineProps}>
        <Timeline.Pin date={finnSøknadsdatoPinDato(søknadsdato, startDato).toDate()}>
          <LabeledValue
            label={<FormattedMessage id="TilkjentYtelse.Soknadsdato" />}
            value={<DateLabel dateString={søknadsdato} />}
          />
        </Timeline.Pin>
        {familiehendelseData.dato && (
          <Timeline.Pin date={finnFamiliehendelsePinDato(familiehendelseData.dato, startDato).toDate()}>
            <LabeledValue
              label={<FormattedMessage id={familiehendelseData.textId} />}
              value={<DateLabel dateString={familiehendelseData.dato} />}
            />
          </Timeline.Pin>
        )}
        <Timeline.Row
          label={finnRolle(fagsak.relasjonsRolleType, alleKodeverk)}
          icon={<GenderIcon aria-hidden gender={fagsak.bruker.kjønn} size="small" />}
        >
          {perioder.map(periode => (
            <Timeline.Period
              key={periode.id}
              start={periode.start}
              end={periode.end}
              status="success"
              onSelectPeriod={() => velgPeriode(periode.id)}
              isActive={valgtPeriode?.id === periode.id}
              icon={periode.erGradert ? <PercentIcon aria-hidden /> : <CheckmarkCircleIcon aria-hidden />}
              title={periode.erGradert ? intl.formatMessage({ id: 'TilkjentYtelse.GradertPeriode' }) : ''}
            >
              <LabeledValue
                horizontal
                label={<FormattedMessage id="TilkjentYtelse.Periode" />}
                value={<PeriodLabel dateStringFom={periode.periode.fom} dateStringTom={periode.periode.tom} />}
              />
              <LabeledValue
                horizontal
                label={<FormattedMessage id="TilkjentYtelse.Dagsats" />}
                value={<BeløpLabel beløp={periode.periode.dagsats} kr />}
              />

              {periode.erGradert && (
                <BodyShort size="small">
                  <FormattedMessage id="TilkjentYtelse.GradertPeriode" />
                </BodyShort>
              )}
            </Timeline.Period>
          ))}
        </Timeline.Row>
      </Timeline>
      <HStack justify="end">{controllerElement}</HStack>
      {valgtPeriode && (
        <TilkjentYtelseTimelineData
          alleKodeverk={alleKodeverk}
          valgtBeregningsresultatPeriode={valgtPeriode.periode}
          velgNestePeriode={velgNestePeriode}
          velgForrigePeriode={velgForrigePeriode}
          erSøknadSvangerskapspenger={fagsak.fagsakYtelseType === 'SVP'}
          arbeidsgiverOpplysningerPerId={arbeidsgiverOpplysningerPerId}
          lukkPeriode={lukkPeriode}
        />
      )}
    </VStack>
  );
};

const sjekkOmGradert = (periode: BeregningsresultatPeriode): boolean => {
  const graderteAndeler = (periode.andeler ?? []).filter(andel => andel.uttak.gradering);
  return graderteAndeler.length > 0;
};

const getFamiliehendelseData = (familieHendelse: FamilieHendelse): { dato?: string; textId: keyof typeof messages } => {
  if (familieHendelse.adopsjon?.omsorgsovertakelseDato) {
    return { dato: familieHendelse.adopsjon.omsorgsovertakelseDato, textId: 'TilkjentYtelse.Omsorgsovertakelsesdato' };
  }
  if (familieHendelse.fødselTermin?.fødselsdato) {
    return { dato: familieHendelse.fødselTermin.fødselsdato, textId: 'TilkjentYtelse.Fodselsdato' };
  }
  if (familieHendelse.fødselTermin?.termindato) {
    return { dato: familieHendelse.fødselTermin.termindato, textId: 'TilkjentYtelse.Termindato' };
  }
  return { dato: undefined, textId: 'TilkjentYtelse.Fodselsdato' };
};

const formatPerioder = (perioder: BeregningsresultatPeriode[] = []): Periode[] =>
  perioder
    .filter(
      periode => periode.andeler?.[0] && (periode.dagsats || (periode.dagsats === 0 && !erAlleAndelerAvslått(periode))),
    )
    .map((periode, index: number) => ({
      erGradert: sjekkOmGradert(periode),
      start: dayjs(periode.fom).toDate(),
      end: dayjs(periode.tom).endOf('day').toDate(),
      id: index,
      periode,
    }));

const finnRolle = (relasjonsRolleType: RelasjonsRolleType, alleKodeverk: AlleKodeverk): string => {
  const kodeverk = alleKodeverk['RelasjonsRolleType'];
  return kodeverk.find(k => k.kode === relasjonsRolleType)?.navn ?? '';
};

const finnFamiliehendelsePinDato = (familiehendelsedato: string, førstePeriodeFom: dayjs.Dayjs): dayjs.Dayjs => {
  const dato = dayjs(familiehendelsedato);
  return dato.isBefore(førstePeriodeFom) ? førstePeriodeFom.subtract(5, 'days') : dato;
};

const finnSøknadsdatoPinDato = (søknadsdato: string, førstePeriodeFom: dayjs.Dayjs): dayjs.Dayjs => {
  const dato = dayjs(søknadsdato);
  return dato.isBefore(førstePeriodeFom) ? førstePeriodeFom.subtract(15, 'days') : dato;
};
