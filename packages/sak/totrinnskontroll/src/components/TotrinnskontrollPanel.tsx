import type { ReactElement, ReactNode } from 'react';
import { type Location, NavLink } from 'react-router';

import { BodyShort, Link, VStack } from '@navikt/ds-react';

import type {
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
  SkjermlenkeType,
  SkjermlenkeTypeFpTilbake,
  TotrinnskontrollAksjonspunkt,
  TotrinnskontrollAksjonspunkterDtoFpTilbake,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
} from '@navikt/fp-types';

import type { GetAksjonspunkttekstFn } from './aksjonspunktTekster/aksjonspunktTekstUtleder';

export interface TotrinnskontrollPanelProps {
  totrinnskontrollSkjermlenkeContext: (
    TotrinnskontrollSkjermlenkeContext | TotrinnskontrollSkjermlenkeContextDtoFpTilbake
  )[];
  skjermlenkeTyper: KodeverkMedNavn<'SkjermlenkeType'>[] | KodeverkMedNavnTilbakekreving<'SkjermlenkeType'>[];
  lagLenke: (skjermlenkeCode: SkjermlenkeType | SkjermlenkeTypeFpTilbake) => Location | undefined;
  getAksjonspunkttekstFn: GetAksjonspunkttekstFn;
}

interface Props extends TotrinnskontrollPanelProps {
  renderVurdering: (
    aksjonspunkt: TotrinnskontrollAksjonspunkt | TotrinnskontrollAksjonspunkterDtoFpTilbake,
    label: ReactElement[],
  ) => ReactNode;
}

export const TotrinnskontrollPanel = ({
  totrinnskontrollSkjermlenkeContext,
  skjermlenkeTyper,
  lagLenke,
  getAksjonspunkttekstFn,
  renderVurdering,
}: Props) => {
  return (
    <VStack gap="space-24">
      {totrinnskontrollSkjermlenkeContext.map(context => {
        if (context.totrinnskontrollAksjonspunkter.length === 0) {
          return null;
        }

        const skjermlenkeTypeKodeverk = skjermlenkeTyper.find(
          skjermlenkeType => skjermlenkeType.kode === context.skjermlenkeType,
        );
        const lenke = lagLenke(context.skjermlenkeType);

        return (
          <VStack key={context.skjermlenkeType} gap="space-16">
            {lenke && skjermlenkeTypeKodeverk && (
              <Link as={NavLink} to={lenke} onClick={() => scroll(0, 0)}>
                {skjermlenkeTypeKodeverk.navn}
              </Link>
            )}
            {context.totrinnskontrollAksjonspunkter.map(aksjonspunkt => (
              <VStack key={aksjonspunkt.aksjonspunktKode} gap="space-8">
                {renderVurdering(
                  aksjonspunkt,
                  getAksjonspunkttekstFn(aksjonspunkt).map((formattedMessage, i) => (
                    <BodyShort as="span" key={lagKey(aksjonspunkt, i)} size="small">
                      {formattedMessage}
                    </BodyShort>
                  )),
                )}
              </VStack>
            ))}
          </VStack>
        );
      })}
    </VStack>
  );
};

const lagKey = (
  aksjonspunkt: TotrinnskontrollAksjonspunkt | TotrinnskontrollAksjonspunkterDtoFpTilbake,
  index: number,
) => aksjonspunkt.aksjonspunktKode.concat('_'.concat(index.toString()));
