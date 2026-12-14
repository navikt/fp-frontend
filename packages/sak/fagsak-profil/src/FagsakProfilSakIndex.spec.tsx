import { render, screen } from '@testing-library/react';

import * as stories from './FagsakProfilSakIndex.stories';

const { Default } = stories;

describe('FagsakProfilSakIndex', () => {
  it('skal vise fagsak-profil', async () => {
    render(<Default.Component />);
    expect(await screen.findByText('Foreldrepenger')).toBeInTheDocument();
    expect(screen.getByLabelText('Dekningsgraden er 100%')).toBeInTheDocument();
    expect(screen.getByText('232341251 - Opprettet')).toBeInTheDocument();
    expect(screen.getByText('Næring')).toBeInTheDocument();
    expect(screen.getByText('Utland')).toBeInTheDocument();
  });
});
