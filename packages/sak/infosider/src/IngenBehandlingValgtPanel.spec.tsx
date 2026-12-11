import { render, screen } from '@testing-library/react';

import * as stories from './InfosiderSakIndex.stories';

const { BehandlingErIkkeValgt, BehandlingerFinnesIkke } = stories;

describe('IngenBehandlingValgtPanel', () => {
  it('skal vise tekst når ingen behandlinger er valgt', async () => {
    render(<BehandlingErIkkeValgt.Component />);
    expect(await screen.findByText('Velg behandling')).toBeInTheDocument();
  });

  it('skal vise tekst når ingen behandlinger finnes', async () => {
    render(<BehandlingerFinnesIkke.Component />);
    expect(await screen.findByText('Ingen behandlinger er opprettet')).toBeInTheDocument();
  });
});
