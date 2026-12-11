import type { ReactElement, ReactNode } from 'react';
import { type Location, NavLink } from 'react-router';

import { BodyShort, Link, VStack } from '@navikt/ds-react';

import type {
  FagsakBehandlingDto,
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
  SkjermlenkeType,
  TotrinnskontrollAksjonspunkt,
  TotrinnskontrollAksjonspunkterDtoFpTilbake,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
} from '@navikt/fp-types';

import { getAksjonspunkttekst } from './aksjonspunktTekster/aksjonspunktTekstUtleder';

export interface TotrinnskontrollPanelProps {
  behandling: FagsakBehandlingDto;
  totrinnskontrollSkjermlenkeContext: (
    TotrinnskontrollSkjermlenkeContext | TotrinnskontrollSkjermlenkeContextDtoFpTilbake
  )[];
  erTilbakekreving: boolean;
  skjemalenkeTyper: KodeverkMedNavn<'SkjermlenkeType'>[] | KodeverkMedNavnTilbakekreving<'SkjermlenkeType'>[];
  faktaOmBeregningTilfeller: KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];
  lagLenke: (skjermlenkeCode: SkjermlenkeType) => Location | undefined;
}

interface Props extends TotrinnskontrollPanelProps {
  renderVurdering: (
    aksjonspunkt: TotrinnskontrollAksjonspunkt | TotrinnskontrollAksjonspunkterDtoFpTilbake,
    label: ReactElement[],
  ) => ReactNode;
}

export const TotrinnskontrollPanel = ({
  behandling,
  totrinnskontrollSkjermlenkeContext,
  erTilbakekreving,
  skjemalenkeTyper,
  faktaOmBeregningTilfeller,
  lagLenke,
  renderVurdering,
}: Props) => {
  return (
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
                  getAksjonspunkttekst(
                    behandling.status,
                    faktaOmBeregningTilfeller,
                    erTilbakekreving,
                    aksjonspunkt,
                    behandling.behandlingsresultat,
                  ).map((formattedMessage, i) => (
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
