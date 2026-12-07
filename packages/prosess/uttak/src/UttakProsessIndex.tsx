import { RawIntlProvider } from 'react-intl';

import { createIntl } from '@navikt/ft-utils';

import type {
  AnnenforelderUttakEøsPeriode,
  ArbeidsgiverOpplysningerPerId,
  BehandlingMedUttaksperioderDto,
  FamilieHendelse,
  Soknad,
  Uttaksresultat,
  UttakStonadskontoer,
} from '@navikt/fp-types';

import { UttakProsessPanel } from './components/UttakProsessPanel';

import messages from '../i18n/nb_NO.json';

const intl = createIntl(messages);

interface Props {
  uttakStonadskontoer: UttakStonadskontoer;
  soknad: Soknad;
  uttaksresultat: Uttaksresultat;
  familiehendelse: FamilieHendelse;
  oppdaterStønadskontoer: (params: BehandlingMedUttaksperioderDto) => Promise<UttakStonadskontoer>;
  arbeidsgiverOpplysningerPerId: ArbeidsgiverOpplysningerPerId;
  annenForelderUttakEøs: AnnenforelderUttakEøsPeriode[] | undefined;
}

export const UttakProsessIndex = ({
  uttaksresultat,
  uttakStonadskontoer,
  familiehendelse,
  soknad,
  oppdaterStønadskontoer,
  arbeidsgiverOpplysningerPerId,
  annenForelderUttakEøs,
}: Props) => (
  <RawIntlProvider value={intl}>
    <UttakProsessPanel
      uttaksresultat={uttaksresultat}
      uttakStonadskontoer={uttakStonadskontoer}
      familiehendelse={familiehendelse}
      soknad={soknad}
      oppdaterStønadskontoer={oppdaterStønadskontoer}
      arbeidsgiverOpplysningerPerId={arbeidsgiverOpplysningerPerId}
      annenForelderUttakEøs={annenForelderUttakEøs}
    />
  </RawIntlProvider>
);
