import { FormattedMessage, useIntl } from 'react-intl';

import { LabeledValue } from '@navikt/ft-ui-komponenter';

import { type OmsorgOgRett } from '@navikt/fp-types';

import { EkspansjonsKort } from '../components/ekspansjonsKort/EkspansjonsKort';

interface Props {
  omsorgOgRett: OmsorgOgRett;
}

export const AnnenPartsYtelser = ({ omsorgOgRett }: Props) => {
  const intl = useIntl();

  if (!omsorgOgRett.registerdata) {
    return null;
  }

  const harAnnenpartUføretrygd = omsorgOgRett.registerdata.harAnnenpartUføretrygd;
  const harAnnenpartForeldrepenger = omsorgOgRett.registerdata.harAnnenpartForeldrepenger;
  const harAnnenpartEngangsstønad = omsorgOgRett.registerdata.harAnnenpartEngangsstønad;

  return (
    <EkspansjonsKort tittel={intl.formatMessage({ id: 'OpplysningsKort.AnnenPartTittel' })} defaultOpen>
      {harAnnenpartUføretrygd !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="AnnenPartsYtelser.HarAnnenPartUføretrygd" />}
          value={
            <FormattedMessage
              id="AnnenPartsYtelser.HarAnnenPartUføretrygd.Svar"
              values={{ uføretrygd: harAnnenpartUføretrygd }}
            />
          }
        />
      )}
      {harAnnenpartForeldrepenger !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="AnnenPartsYtelser.Foreldrepenger" />}
          value={
            <FormattedMessage
              id="AnnenPartsYtelser.Foreldrepenger.Svar"
              values={{ foreldrepenger: harAnnenpartForeldrepenger }}
            />
          }
        />
      )}
      {harAnnenpartEngangsstønad !== 'IKKE_RELEVANT' && (
        <LabeledValue
          size="small"
          label={<FormattedMessage id="AnnenPartsYtelser.Engangsstønad" />}
          value={
            <FormattedMessage
              id="AnnenPartsYtelser.Engangsstønad.Svar"
              values={{ engangsstønad: harAnnenpartEngangsstønad }}
            />
          }
        />
      )}
    </EkspansjonsKort>
  );
};
