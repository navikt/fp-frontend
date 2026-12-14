import { render, screen } from '@testing-library/react';

import * as stories from './SnarvegerHjelpModal.stories';

const { Åpen } = stories;

describe('SnarvegerHjelpModal', () => {
  it('skal vise snarveghjelpa i modal', async () => {
    render(<Åpen.Component />);

    expect(await screen.findByRole('dialog', { name: 'Tastatursnarveier' })).toBeInTheDocument();
    expect(screen.getByText('Gå til oppgavelisten')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Bruk tastatursnarveier' })).toBeChecked();
  });
});
