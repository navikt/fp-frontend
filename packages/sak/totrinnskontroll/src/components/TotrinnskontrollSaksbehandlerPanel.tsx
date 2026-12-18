import { FormattedMessage, useIntl } from 'react-intl';
import { type Location, NavLink } from 'react-router';

import { CheckmarkIcon, XMarkOctagonIcon } from '@navikt/aksel-icons';
import { BodyLong, BodyShort, HStack, Link, VStack } from '@navikt/ds-react';
import { BTag, decodeHtmlEntity } from '@navikt/ft-utils';

import type {
  FagsakBehandlingDto,
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
  SkjermlenkeType,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
  VurderÅrsak,
} from '@navikt/fp-types';

import { getAksjonspunkttekst } from './aksjonspunktTekster/aksjonspunktTekstUtleder';

const VurderPåNyttPunkter = ({
  vurderPaNyttArsaker,
  vurderArsaker,
}: {
  vurderPaNyttArsaker: VurderÅrsak[];
  vurderArsaker: KodeverkMedNavn<'VurderÅrsak'>[] | KodeverkMedNavnTilbakekreving<'VurderÅrsak'>[];
}) => (
  <div>
    {vurderPaNyttArsaker.map(item => (
      <HStack gap="space-8" align="center" key={item}>
        <XMarkOctagonIcon color="var(--ax-danger-700)" fontSize="2rem" />
        <div>{vurderArsaker.find(arsak => item === arsak.kode)?.navn}</div>
      </HStack>
    ))}
  </div>
);

interface Props {
  behandling: FagsakBehandlingDto;
  totrinnskontrollSkjermlenkeContext: (
    TotrinnskontrollSkjermlenkeContext | TotrinnskontrollSkjermlenkeContextDtoFpTilbake
  )[];
  erTilbakekreving: boolean;
  skjemalenkeTyper: KodeverkMedNavn<'SkjermlenkeType'>[] | KodeverkMedNavnTilbakekreving<'SkjermlenkeType'>[];
  vurderArsaker: KodeverkMedNavn<'VurderÅrsak'>[] | KodeverkMedNavnTilbakekreving<'VurderÅrsak'>[];
  faktaOmBeregningTilfeller: KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];
  lagLenke: (skjermlenkeCode: SkjermlenkeType) => Location | undefined;
}

export const TotrinnskontrollSaksbehandlerPanel = ({
  behandling,
  totrinnskontrollSkjermlenkeContext,
  erTilbakekreving,
  skjemalenkeTyper,
  vurderArsaker,
  faktaOmBeregningTilfeller,
  lagLenke,
}: Props) => {
  const intl = useIntl();
  return (
    <VStack gap="space-24">
      <BodyShort>
        <FormattedMessage id="ToTrinnsForm.LøstAksjonspunkt" values={{ b: BTag }} />
      </BodyShort>

      {totrinnskontrollSkjermlenkeContext.map(context => {
        const aksjonspunkter = context.totrinnskontrollAksjonspunkter;
        const skjermlenkeTypeKodeverk = skjemalenkeTyper.find(
          skjemalenkeType => skjemalenkeType.kode === context.skjermlenkeType,
        );

        if (aksjonspunkter.length === 0) {
          return null;
        }
        const lenke = lagLenke(context.skjermlenkeType);
        return (
          <VStack key={context.skjermlenkeType} gap="space-16">
            {lenke && skjermlenkeTypeKodeverk && (
              <Link as={NavLink} to={lenke} onClick={() => scroll(0, 0)}>
                {skjermlenkeTypeKodeverk.navn}
              </Link>
            )}

            {aksjonspunkter.map(aksjonspunkt => {
              const aksjonspunktTexts = getAksjonspunkttekst(
                behandling.status,
                faktaOmBeregningTilfeller,
                erTilbakekreving,
                aksjonspunkt,
                behandling.behandlingsresultat,
              );

              return (
                <VStack gap="space-8" key={aksjonspunkt.aksjonspunktKode}>
                  {aksjonspunktTexts.map((formattedMessage, index) => (
                    <div key={aksjonspunkt.aksjonspunktKode.concat('_'.concat(index.toString()))}>
                      <BodyShort size="small">{formattedMessage}</BodyShort>
                    </div>
                  ))}

                  {aksjonspunkt.totrinnskontrollGodkjent ? (
                    <HStack gap="space-8" align="center">
                      <CheckmarkIcon
                        title={intl.formatMessage({ id: 'ToTrinnsForm.Godkjent' })}
                        color="var(--ax-success-600)"
                        fontSize="2rem"
                      />
                      <FormattedMessage id="ToTrinnsForm.Godkjent" />
                    </HStack>
                  ) : (
                    <VurderPåNyttPunkter
                      vurderPaNyttArsaker={aksjonspunkt.vurderPaNyttArsaker}
                      vurderArsaker={vurderArsaker}
                    />
                  )}

                  {aksjonspunkt.besluttersBegrunnelse && (
                    <BodyLong className="whitespace-pre-wrap">
                      {decodeHtmlEntity(aksjonspunkt.besluttersBegrunnelse)}
                    </BodyLong>
                  )}
                </VStack>
              );
            })}
          </VStack>
        );
      })}
    </VStack>
  );
};
