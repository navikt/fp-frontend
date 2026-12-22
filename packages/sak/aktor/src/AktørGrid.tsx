import React, { type ReactElement, type ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';

import { BodyShort, VStack } from '@navikt/ds-react';

// eslint-disable-next-line import-x/no-restricted-paths -- TODO: Flytt det delte visittkortet til en fellespakke.
import { VisittkortSakIndex } from '@navikt/fp-sak-visittkort';
import type { Aktor, KodeverkMedNavn } from '@navikt/fp-types';

interface Props {
  aktorInfo: Aktor;
  fagsakStatuser: KodeverkMedNavn<'FagsakStatus'>[];
  fagsakYtelseTyper: KodeverkMedNavn<'FagsakYtelseType'>[];
  renderSomLenke: (className: string | undefined, fagsakKomponent: ReactNode, saksnummer: string) => ReactElement;
}

export const AktørGrid = ({ aktorInfo, fagsakStatuser, fagsakYtelseTyper, renderSomLenke }: Props) => {
  return (
    <>
      <VisittkortSakIndex bruker={aktorInfo.person} />
      <VStack gap="space-16" align="center" margin="space-20">
        {aktorInfo.fagsaker.length > 0 ? (
          aktorInfo.fagsaker.map(fagsak => {
            const fagsakYtelseNavn = fagsakYtelseTyper.find(s => s.kode === fagsak.fagsakYtelseType)?.navn;
            const fagsakStatusNavn = fagsakStatuser.find(s => s.kode === fagsak.status)?.navn;
            return (
              <React.Fragment key={fagsak.saksnummer}>
                {renderSomLenke(
                  undefined,
                  `${fagsakYtelseNavn} (${fagsak.saksnummer}) ${fagsakStatusNavn}`,
                  fagsak.saksnummer,
                )}
              </React.Fragment>
            );
          })
        ) : (
          <BodyShort size="medium" textColor="subtle">
            <FormattedMessage id="AktoerGrid.IngenFagsaker" />
          </BodyShort>
        )}
      </VStack>
    </>
  );
};
