import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './SletteSaksbehandlerModal.stories';
const { Default } = stories;

describe('SletteSaksbehandlerModal', () => {
  it('skal vise modal og slette ved å trykk ja', async () => {
    const fjernSaksbehandler = vi.fn();
    render(<Default.Component fjernSaksbehandler={fjernSaksbehandler} />);
    expect(await screen.findByText('Ønsker du å slette Espen Utvikler?')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));

    await waitFor(() => expect(fjernSaksbehandler).toHaveBeenCalledTimes(1));
  });
});
