import { type ComponentProps } from 'react';
import { useIntl } from 'react-intl';
import { useNavigate } from 'react-router';

import type { Theme } from '@navikt/ds-react';

import { FellesDekorator, type QueryStrings } from '@navikt/fp-app-felles';
import { getAvdelingslederLenke, getJournalføringLenke } from '@navikt/fp-konstanter';
import { type DekoratorLenke, type VtpLenker } from '@navikt/fp-sak-dekorator';
import type { NavAnsatt } from '@navikt/fp-types';

import { GLOBALE_SNARVEG_IDER } from '../../snarveger/snarvegDefinisjoner';
import { useRegistrerSnarveg, useSnarvegerContextValgfri } from '../../snarveger/SnarvegerContext';
import { getFagsakHref, utbetalingsdataIs15RoutePath } from '../paths';

const VTP_LENKER: VtpLenker = {
  tilSak: saksnummer => getFagsakHref(saksnummer),
  tilPerson: aktørId => `/aktoer/${aktørId}`,
};

interface Props {
  queryStrings: QueryStrings;
  setSiteHeight: (headerHeight: number) => void;
  crashMessage?: string;
  hideErrorMessages?: boolean;
  theme: ComponentProps<typeof Theme>['theme'];
  setTheme: (theme: NonNullable<ComponentProps<typeof Theme>['theme']>) => void;
  navAnsatt?: NavAnsatt;
}

export const Dekorator = ({ navAnsatt, ...rest }: Props) => {
  const intl = useIntl();

  const { navn = '', kanOppgavestyre = false, kanSaksbehandle = false } = navAnsatt ?? {};

  const navigate = useNavigate();
  const snarvegerContext = useSnarvegerContextValgfri();
  const gotToAppRoot = () => {
    void navigate('/');
  };

  const visUtbetalingsdataSide = (e: React.SyntheticEvent) => {
    void navigate(utbetalingsdataIs15RoutePath);
    e.preventDefault();
  };

  useRegistrerSnarveg(
    GLOBALE_SNARVEG_IDER.AVDELINGSLEDER,
    () => (location.href = getAvdelingslederLenke()),
    kanOppgavestyre,
  );
  useRegistrerSnarveg(
    GLOBALE_SNARVEG_IDER.JOURNALFØRING,
    () => (location.href = getJournalføringLenke()),
    kanSaksbehandle,
  );

  const interneLenker: DekoratorLenke[] = [
    ...(kanOppgavestyre
      ? [
          {
            tekst: intl.formatMessage({ id: 'Dekorator.Avdelingsleder' }),
            callback: () => (location.href = getAvdelingslederLenke()),
          },
        ]
      : []),
    ...(kanSaksbehandle
      ? [
          {
            tekst: intl.formatMessage({ id: 'Dekorator.Journalforing' }),
            callback: () => (location.href = getJournalføringLenke()),
          },
        ]
      : []),
    {
      tekst: intl.formatMessage({ id: 'Dekorator.Utbetalingsdata' }),
      callback: (e: React.SyntheticEvent) => visUtbetalingsdataSide(e),
    },
  ];

  return (
    <FellesDekorator
      tittel={intl.formatMessage({ id: 'Dekorator.Foreldrepenger' })}
      interneLenker={interneLenker}
      ansattnavn={navn}
      gotToAppRoot={gotToAppRoot}
      visTastatursnarveier={snarvegerContext ? () => snarvegerContext.settSnarveiModalÅpen(true) : undefined}
      vtpLenker={VTP_LENKER}
      {...rest}
    />
  );
};
