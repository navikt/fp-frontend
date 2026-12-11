import { FormattedMessage, useIntl } from 'react-intl';

import { CheckmarkIcon, XMarkOctagonIcon } from '@navikt/aksel-icons';
import { BodyLong, BodyShort, HStack, VStack } from '@navikt/ds-react';
import { BTag, decodeHtmlEntity } from '@navikt/ft-utils';

import type { KodeverkMedNavn, KodeverkMedNavnTilbakekreving } from '@navikt/fp-types';

import { TotrinnskontrollPanel, type TotrinnskontrollPanelProps } from './TotrinnskontrollPanel';

interface Props extends TotrinnskontrollPanelProps {
  vurderArsaker: KodeverkMedNavn<'VurderÅrsak'>[] | KodeverkMedNavnTilbakekreving<'VurderÅrsak'>[];
}

export const TotrinnskontrollSaksbehandlerPanel = ({ vurderArsaker, ...panelProps }: Props) => {
  const intl = useIntl();

  return (
    <VStack gap="space-24">
      <BodyShort>
        <FormattedMessage id="ToTrinnsForm.LøstAksjonspunkt" values={{ b: BTag }} />
      </BodyShort>
      <TotrinnskontrollPanel
        {...panelProps}
        renderVurdering={({ totrinnskontrollGodkjent, besluttersBegrunnelse, vurderPaNyttArsaker }, label) => (
          <>
            <VStack gap="space-4">
              {label}
              {totrinnskontrollGodkjent && (
                <HStack gap="space-8" align="center" wrap={false}>
                  <CheckmarkIcon
                    title={intl.formatMessage({ id: 'ToTrinnsForm.Godkjent' })}
                    color="var(--ax-success-600)"
                    fontSize="1.75rem"
                  />
                  <BodyShort as="span">
                    <FormattedMessage id="ToTrinnsForm.Godkjent" />
                  </BodyShort>
                </HStack>
              )}

              {!totrinnskontrollGodkjent && (
                <div>
                  {vurderPaNyttArsaker.map(item => (
                    <HStack gap="space-8" align="center" wrap={false} key={item}>
                      <XMarkOctagonIcon color="var(--ax-danger-700)" fontSize="1.75rem" />
                      <BodyShort as="span">{vurderArsaker.find(arsak => item === arsak.kode)?.navn}</BodyShort>
                    </HStack>
                  ))}
                </div>
              )}
            </VStack>

            {besluttersBegrunnelse && (
              <BodyLong
                className="mt-2 pl-2 border-l-4 border-ax-border-neutral-subtle whitespace-pre-line"
                aria-label={intl.formatMessage({ id: 'ToTrinnsForm.BesluttersBegrunnelse' })}
              >
                {decodeHtmlEntity(besluttersBegrunnelse) ?? ''}
              </BodyLong>
            )}
          </>
        )}
      />
    </VStack>
  );
};
