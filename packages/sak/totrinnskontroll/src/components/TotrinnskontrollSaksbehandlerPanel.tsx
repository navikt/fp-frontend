import { useId } from 'react';
import { FormattedMessage } from 'react-intl';

import { CheckmarkIcon, XMarkOctagonIcon } from '@navikt/aksel-icons';
import { BodyLong, BodyShort, HStack, VStack } from '@navikt/ds-react';
import { BTag, decodeHtmlEntity } from '@navikt/ft-utils';

import type { KodeverkMedNavn, KodeverkMedNavnTilbakekreving, VurderÅrsak } from '@navikt/fp-types';

import { TotrinnskontrollPanel, type TotrinnskontrollPanelProps } from './TotrinnskontrollPanel';

const VurderPåNyttPunkter = ({
  vurderPaNyttArsaker,
  vurderArsaker,
}: {
  vurderPaNyttArsaker: VurderÅrsak[];
  vurderArsaker: KodeverkMedNavn<'VurderÅrsak'>[] | KodeverkMedNavnTilbakekreving<'VurderÅrsak'>[];
}) => (
  <div>
    {vurderPaNyttArsaker.map(item => (
      <HStack gap="space-8" align="center" wrap={false} key={item}>
        <XMarkOctagonIcon color="var(--ax-danger-700)" fontSize="2rem" aria-hidden />
        <BodyShort as="span">{vurderArsaker.find(arsak => item === arsak.kode)?.navn}</BodyShort>
      </HStack>
    ))}
  </div>
);

interface Props extends TotrinnskontrollPanelProps {
  vurderArsaker: KodeverkMedNavn<'VurderÅrsak'>[] | KodeverkMedNavnTilbakekreving<'VurderÅrsak'>[];
}

export const TotrinnskontrollSaksbehandlerPanel = ({ vurderArsaker, ...panelProps }: Props) => {
  return (
    <VStack gap="space-24">
      <BodyShort>
        <FormattedMessage id="ToTrinnsForm.LøstAksjonspunkt" values={{ b: BTag }} />
      </BodyShort>

      <TotrinnskontrollPanel
        {...panelProps}
        renderVurdering={({ totrinnskontrollGodkjent, vurderPaNyttArsaker, besluttersBegrunnelse }, label) => (
          <>
            {label}
            {totrinnskontrollGodkjent ? (
              <HStack gap="space-8" align="center" wrap={false}>
                <CheckmarkIcon color="var(--ax-success-600)" fontSize="2rem" aria-hidden />
                <BodyShort as="span">
                  <FormattedMessage id="ToTrinnsForm.Godkjent" />
                </BodyShort>
              </HStack>
            ) : (
              <VurderPåNyttPunkter vurderPaNyttArsaker={vurderPaNyttArsaker} vurderArsaker={vurderArsaker} />
            )}

            {besluttersBegrunnelse && <BesluttersBegrunnelse begrunnelse={besluttersBegrunnelse} />}
          </>
        )}
      />
    </VStack>
  );
};

const BesluttersBegrunnelse = ({ begrunnelse }: { begrunnelse: string }) => {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="mt-2 border-l-4 border-ax-border-neutral-subtle pl-2">
      <BodyShort size="small" id={labelId}>
        <FormattedMessage id="ToTrinnsForm.BesluttersBegrunnelse" />
      </BodyShort>
      <BodyLong className="whitespace-pre-wrap">{decodeHtmlEntity(begrunnelse)}</BodyLong>
    </div>
  );
};
