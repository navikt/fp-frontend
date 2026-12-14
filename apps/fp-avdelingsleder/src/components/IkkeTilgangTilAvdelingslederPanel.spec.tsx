import { render, screen } from '@testing-library/react';

import * as stories from './IkkeTilgangTilAvdelingslederPanel.stories';

const { IkkeTilgangTilAvdelingsleder } = stories;

describe('IkkeTilgangTilAvdelingslederPanel', () => {
  it('skal vise side for ikke tilgang til avdelingsleder', async () => {
    render(<IkkeTilgangTilAvdelingsleder.Component />);
    expect(await screen.findByText('Du har ikke tilgang til å bruke dette programmet')).toBeInTheDocument();
  });
});
