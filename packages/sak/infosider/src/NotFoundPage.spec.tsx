import { render, screen } from '@testing-library/react';

import * as stories from './InfosiderSakIndex.stories';

const { SideIkkeFunnet } = stories;

describe('NotFoundPage', () => {
  it('skal rendre NotFoundPage korrekt', async () => {
    render(<SideIkkeFunnet.Component />);
    expect(await screen.findByText('Beklager, vi finner ikke siden du leter etter.')).toBeInTheDocument();
  });
});
