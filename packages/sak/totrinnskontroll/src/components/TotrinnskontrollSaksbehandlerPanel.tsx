import { FormattedMessage } from 'react-intl';
import { type Location, NavLink } from 'react-router';

import { CheckmarkIcon, XMarkOctagonIcon } from '@navikt/aksel-icons';
import { BodyLong, BodyShort, HStack, Link, VStack } from '@navikt/ds-react';
import { BTag, decodeHtmlEntity } from '@navikt/ft-utils';

import type {
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
  SkjermlenkeType,
  SkjermlenkeTypeFpTilbake,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
  VurderÅrsak,
} from '@navikt/fp-types';

import { type GetAksjonspunkttekstFn } from './aksjonspunktTekster/aksjonspunktTekstUtleder';

interface Props {
  totrinnskontrollSkjermlenkeContext: (
    TotrinnskontrollSkjermlenkeContext | TotrinnskontrollSkjermlenkeContextDtoFpTilbake
  )[];
  skjermlenkeTyper: KodeverkMedNavn<'SkjermlenkeType'>[] | KodeverkMedNavnTilbakekreving<'SkjermlenkeType'>[];
  vurderArsaker: KodeverkMedNavn<'VurderÅrsak'>[] | KodeverkMedNavnTilbakekreving<'VurderÅrsak'>[];
  lagLenke: (skjermlenkeCode: SkjermlenkeType | SkjermlenkeTypeFpTilbake) => Location | undefined;
  getAksjonspunkttekstFn: GetAksjonspunkttekstFn;
}

export const TotrinnskontrollSaksbehandlerPanel = ({
  totrinnskontrollSkjermlenkeContext,
  skjermlenkeTyper,
  vurderArsaker,
  lagLenke,
  getAksjonspunkttekstFn,
}: Props) => {
  return (
    <VStack gap="space-24">
      <BodyShort>
        <FormattedMessage id="ToTrinnsForm.LøstAksjonspunkt" values={{ b: BTag }} />
      </BodyShort>

      {totrinnskontrollSkjermlenkeContext.map(context => {
        const aksjonspunkter = context.totrinnskontrollAksjonspunkter;
        const skjermlenkeTypeKodeverk = skjermlenkeTyper.find(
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
              const aksjonspunktTexts = getAksjonspunkttekstFn(aksjonspunkt);

              return (
                <VStack gap="space-8" key={aksjonspunkt.aksjonspunktKode}>
                  {aksjonspunktTexts.map((formattedMessage, index) => (
                    <div key={aksjonspunkt.aksjonspunktKode.concat('_'.concat(index.toString()))}>
                      <BodyShort size="small">{formattedMessage}</BodyShort>
                    </div>
                  ))}

                  {aksjonspunkt.totrinnskontrollGodkjent ? (
                    <HStack gap="space-8" align="center">
                      <CheckmarkIcon color="var(--ax-success-600)" fontSize="2rem" aria-hidden />
                      <BodyShort as="span">
                        <FormattedMessage id="ToTrinnsForm.Godkjent" />
                      </BodyShort>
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

const VurderPåNyttPunkter = ({
  vurderPaNyttArsaker,
  vurderArsaker,
}: {
  vurderPaNyttArsaker: VurderÅrsak[];
  vurderArsaker: Props['vurderArsaker'];
}) => (
  <div>
    {vurderPaNyttArsaker.map(item => (
      <HStack gap="space-8" align="center" key={item}>
        <XMarkOctagonIcon color="var(--ax-danger-700)" fontSize="2rem" aria-hidden />
        <BodyShort as="span">{vurderArsaker.find(arsak => item === arsak.kode)?.navn}</BodyShort>
      </HStack>
    ))}
  </div>
);
