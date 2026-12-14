import { render, screen } from '@testing-library/react';

import * as stories from './Adventslys.stories';

const { FørsteSøndagIAdvent, TredjeSøndagIAdvent, Jul, UtenforAdvent } = stories;

describe('Adventslys', () => {
  it('skal vise hvilken søndag i advent det er', () => {
    render(<FørsteSøndagIAdvent.Component />);
    expect(screen.getByRole('img', { name: '1. søndag i advent' })).toBeInTheDocument();
  });

  it('skal vise tredje søndag i advent', () => {
    render(<TredjeSøndagIAdvent.Component />);
    expect(screen.getByRole('img', { name: '3. søndag i advent' })).toBeInTheDocument();
  });

  it('skal ønske god jul etter julaften', () => {
    render(<Jul.Component />);
    expect(screen.getByRole('img', { name: 'God jul' })).toBeInTheDocument();
  });

  it('skal ikke vise lys utenfor advent og jul', () => {
    render(<UtenforAdvent.Component />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
