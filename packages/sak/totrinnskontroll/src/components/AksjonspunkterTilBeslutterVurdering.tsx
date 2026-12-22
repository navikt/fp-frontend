import { type Location, NavLink } from 'react-router';

import { BodyShort, Link, VStack } from '@navikt/ds-react';

import type {
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
  SkjermlenkeType,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
} from '@navikt/fp-types';

import { type GetAksjonspunkttekstFn } from './aksjonspunktTekster/aksjonspunktTekstUtleder';
import { GodkjenningPanel } from './GodkjenningPanel';

interface Props {
  totrinnskontrollSkjermlenkeContext: (
    TotrinnskontrollSkjermlenkeContext | TotrinnskontrollSkjermlenkeContextDtoFpTilbake
  )[];
  readOnly: boolean;
  skjemalenkeTyper: KodeverkMedNavn<'SkjermlenkeType'>[] | KodeverkMedNavnTilbakekreving<'SkjermlenkeType'>[];
  lagLenke: (skjermlenkeCode: SkjermlenkeType) => Location | undefined;
  getAksjonspunkttekstFn: GetAksjonspunkttekstFn;
}

export const AksjonspunkterTilBeslutterVurdering = ({
  totrinnskontrollSkjermlenkeContext,
  readOnly,
  skjemalenkeTyper,
  lagLenke,
  getAksjonspunkttekstFn,
}: Props) => (
  <VStack gap="space-24">
    {totrinnskontrollSkjermlenkeContext.map(context => {
      if (context.totrinnskontrollAksjonspunkter.length === 0) {
        return null;
      }

      const skjermlenkeTypeKodeverk = skjemalenkeTyper.find(
        skjemalenkeType => skjemalenkeType.kode === context.skjermlenkeType,
      );

      const lenke = lagLenke(context.skjermlenkeType);

      return (
        <VStack gap="space-16" key={context.skjermlenkeType}>
          {lenke && skjermlenkeTypeKodeverk && (
            <Link as={NavLink} to={lenke} onClick={() => scroll(0, 0)}>
              {skjermlenkeTypeKodeverk.navn}
            </Link>
          )}
          {context.totrinnskontrollAksjonspunkter.map(aksjonspunkt => {
            const aksjonspunktTexts = getAksjonspunkttekstFn(aksjonspunkt);
            return (
              <GodkjenningPanel
                key={aksjonspunkt.aksjonspunktKode}
                readOnly={readOnly}
                aksjonspunktKode={aksjonspunkt.aksjonspunktKode}
                label={aksjonspunktTexts.map((formattedMessage, i) => (
                  <BodyShort as="span" key={lagKey(aksjonspunkt.aksjonspunktKode, i)} size="small">
                    {formattedMessage}
                  </BodyShort>
                ))}
              />
            );
          })}
        </VStack>
      );
    })}
  </VStack>
);

const lagKey = (aksjonspunktKode: string, index: number) => aksjonspunktKode.concat('_'.concat(index.toString()));
