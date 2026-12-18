import { type Location, NavLink } from 'react-router';

import { BodyShort, Link, VStack } from '@navikt/ds-react';

import type {
  FagsakBehandlingDto,
  KodeverkMedNavn,
  KodeverkMedNavnTilbakekreving,
  SkjermlenkeType,
  TotrinnskontrollSkjermlenkeContext,
  TotrinnskontrollSkjermlenkeContextDtoFpTilbake,
} from '@navikt/fp-types';

import { getAksjonspunkttekst } from './aksjonspunktTekster/aksjonspunktTekstUtleder';
import { GodkjenningPanel } from './GodkjenningPanel';

interface Props {
  behandling: FagsakBehandlingDto;
  totrinnskontrollSkjermlenkeContext: (
    | TotrinnskontrollSkjermlenkeContext
    | TotrinnskontrollSkjermlenkeContextDtoFpTilbake
  )[];
  readOnly: boolean;
  erTilbakekreving: boolean;
  skjemalenkeTyper: KodeverkMedNavn<'SkjermlenkeType'>[] | KodeverkMedNavnTilbakekreving<'SkjermlenkeType'>[];
  faktaOmBeregningTilfeller: KodeverkMedNavn<'FaktaOmBeregningTilfelle'>[];
  lagLenke: (skjermlenkeCode: SkjermlenkeType) => Location | undefined;
}

export const AksjonspunktGodkjenningFieldArray = ({
  behandling,
  totrinnskontrollSkjermlenkeContext,
  readOnly,
  erTilbakekreving,
  skjemalenkeTyper,
  faktaOmBeregningTilfeller,
  lagLenke,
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
          <VStack gap="space-16" key={context.skjermlenkeType}>
            {lenke && skjermlenkeTypeKodeverk && (
              <Link as={NavLink} to={lenke} onClick={() => scroll(0, 0)}>
                {skjermlenkeTypeKodeverk.navn}
              </Link>
            )}
            {context.totrinnskontrollAksjonspunkter.map(aksjonspunkt => {
              const aksjonspunktTexts = getAksjonspunkttekst(
                behandling.status,
                faktaOmBeregningTilfeller,
                erTilbakekreving,
                aksjonspunkt,
                behandling.behandlingsresultat,
              );
              return (
                <VStack gap="space-8" key={aksjonspunkt.aksjonspunktKode}>
                  <GodkjenningPanel
                    readOnly={readOnly}
                    aksjonspunktKode={aksjonspunkt.aksjonspunktKode}
                    label={aksjonspunktTexts.map((formattedMessage, i) => (
                      <BodyShort key={lagKey(aksjonspunkt.aksjonspunktKode, i)} size="small">
                        {formattedMessage}
                      </BodyShort>
                    ))}
                  />
                </VStack>
              );
            })}
          </VStack>
        );
      })}
    </VStack>
  );
};

const lagKey = (aksjonspunktKode: string, index: number) => aksjonspunktKode.concat('_'.concat(index.toString()));
