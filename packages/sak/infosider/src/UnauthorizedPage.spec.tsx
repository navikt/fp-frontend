import { render, screen } from '@testing-library/react';

import * as stories from './InfosiderSakIndex.stories';

const { IkkeInnloggetBruker } = stories;

describe('UnauthorizedPage', () => {
  it('skal rendre UnauthorizedPage korrekt', async () => {
    render(<IkkeInnloggetBruker.Component />);
    expect(await screen.findByText('Du må logge inn for å få tilgang til systemet')).toBeInTheDocument();
  });
});
