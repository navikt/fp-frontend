import preview from '../.storybook/preview';
import { ForbiddenPage } from './ForbiddenPage';
import { IngenBehandlingValgtPanel } from './IngenBehandlingValgtPanel';
import { NotFoundPage } from './NotFoundPage';
import { UnauthorizedPage } from './UnauthorizedPage';

const meta = preview.meta({
  title: 'sak/sak-infosider',
});

export const HarIkkeTilgang = meta.story({
  render: () => <ForbiddenPage renderSomLenke={tekst => <a href="test">{tekst}</a>} />,
});

export const SideIkkeFunnet = meta.story({
  render: () => <NotFoundPage renderSomLenke={tekst => <a href="test">{tekst}</a>} />,
});

export const IkkeInnloggetBruker = meta.story({
  render: () => <UnauthorizedPage renderSomLenke={tekst => <a href="test">{tekst}</a>} />,
});

export const BehandlingErIkkeValgt = meta.story({
  render: () => <IngenBehandlingValgtPanel numBehandlinger={2} />,
});

export const BehandlingerFinnesIkke = meta.story({
  render: () => <IngenBehandlingValgtPanel numBehandlinger={0} />,
});
