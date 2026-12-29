import { FormattedMessage, useIntl } from 'react-intl';

import { LabeledValue } from '@navikt/ft-ui-komponenter';
import { capitalizeFirstLetter } from '@navikt/ft-utils';

import { type AlleKodeverk, type OmsorgOgRett } from '@navikt/fp-types';

import { EkspansjonsKort } from '../components/ekspansjonsKort/EkspansjonsKort';

interface Props {
  omsorgOgRett: OmsorgOgRett;
  alleKodeverk: AlleKodeverk;
}

export const OpplysningerFraSoknad = ({ omsorgOgRett, alleKodeverk }: Props) => {
  const intl = useIntl();

  const annenpartRettighet = omsorgOgRett.søknad.annenpartRettighet;
  const harRettNorge = annenpartRettighet?.harRettNorge ?? 'IKKE_RELEVANT';
  const harUføretrygd = annenpartRettighet?.harUføretrygd ?? 'IKKE_RELEVANT';
  const harOppholdEØS = annenpartRettighet?.harOppholdEØS ?? 'IKKE_RELEVANT';
  const harRettEØS = annenpartRettighet?.harRettEØS ?? 'IKKE_RELEVANT';
  const harSøkerAleneOmsorg = omsorgOgRett.søknad.søkerHarAleneomsorg;
  const { annenpartIdent, annenpartBostedsland } = omsorgOgRett.søknad;
  const bostedsland = alleKodeverk.Landkoder.find(land => land.kode === annenpartBostedsland)?.navn;
  const formattedAnnenpartBostedsland = bostedsland
    ? capitalizeFirstLetter(bostedsland.toLowerCase())
    : annenpartBostedsland;

  return (
    <EkspansjonsKort
      tittel={intl.formatMessage({ id: 'OpplysningsKort.OpplysningerFraSøknadTittel' })}
      kilde="SØKNAD"
      defaultOpen
    >
      {annenpartIdent !== undefined && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="OpplysningerFraSøknad.Fødselsnummer" />}
          value={<FormattedMessage id="OpplysningerFraSøknad.Fødselsnummer.Svar" values={{ fnr: annenpartIdent }} />}
        />
      )}
      {annenpartBostedsland !== undefined && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="OpplysningerFraSøknad.Bostedsland" />}
          value={
            <FormattedMessage
              id="OpplysningerFraSøknad.Bostedsland.Svar"
              values={{ bostedsland: formattedAnnenpartBostedsland }}
            />
          }
        />
      )}
      {harSøkerAleneOmsorg !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="OpplysningerFraSøknad.HarSøkerAleneOmsorg" />}
          value={
            <FormattedMessage
              id="OpplysningerFraSøknad.HarSøkerAleneOmsorg.Svar"
              values={{ aleneOmsorg: harSøkerAleneOmsorg }}
            />
          }
        />
      )}
      {harRettNorge !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="HarAnnenForelderRettFelter.HarAnnenForelderRett" />}
          value={
            <FormattedMessage id="OpplysningerFraSøknad.HarAnnenForelderRett.Svar" values={{ iNorge: harRettNorge }} />
          }
        />
      )}
      {harOppholdEØS !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="OpplysningerFraSøknad.HarOppholdIEØS" />}
          value={
            <FormattedMessage id="OpplysningerFraSøknad.HarOppholdIEØS.Svar" values={{ oppholdEØS: harOppholdEØS }} />
          }
        />
      )}
      {harRettEØS !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="OpplysningerFraSøknad.HarRettEØS" />}
          value={<FormattedMessage id="OpplysningerFraSøknad.HarRettEØS.Svar" values={{ rettEØS: harRettEØS }} />}
        />
      )}
      {harUføretrygd !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="OpplysningerFraSøknad.HarUføretrygd" />}
          value={
            <FormattedMessage id="OpplysningerFraSøknad.HarUføretrygd.Svar" values={{ uføretrygd: harUføretrygd }} />
          }
        />
      )}
    </EkspansjonsKort>
  );
};
