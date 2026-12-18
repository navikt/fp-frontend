import { VStack } from '@navikt/ds-react';

import { MinAktivitetIndex } from './minAktivitet/MinAktivitetIndex';
import { SistBehandledeSaker } from './sistBehandlede/SistBehandledeSaker';

interface Props {
  åpneFagsak: (saksnummer: string, behandlingUuid?: string) => void;
}

export const SaksstøttePaneler = ({ åpneFagsak }: Props) => (
  <VStack gap="space-40">
    <MinAktivitetIndex />
    <SistBehandledeSaker åpneFagsak={åpneFagsak} />
  </VStack>
);
