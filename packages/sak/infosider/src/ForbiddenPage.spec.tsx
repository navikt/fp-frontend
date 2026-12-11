import { render, screen } from '@testing-library/react';

import * as stories from './InfosiderSakIndex.stories';

const { HarIkkeTilgang } = stories;

describe('ForbiddenPage', () => {
  it('skal rendre ForbiddenPage korrekt', async () => {
    render(<HarIkkeTilgang.Component />);
    expect(await screen.findByText('Du har ikke tilgang til å slå opp denne personen')).toBeInTheDocument();
  });
});
