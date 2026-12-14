import { render, screen } from '@testing-library/react';

import * as stories from './UkjentAdresseMeldingIndex.stories';

const { IngenAdresse } = stories;

describe('UkjentAdresseMeldingIndex', () => {
  it('skal vise panelet om brukeren mangler adresse', async () => {
    render(<IngenAdresse.Component />);
    expect(
      await screen.findByText(
        'Brukeren har ikke en registrert adresse. Utsendelse av brev kan feile om brukeren ikke er digital.',
      ),
    ).toBeInTheDocument();
  });
});
