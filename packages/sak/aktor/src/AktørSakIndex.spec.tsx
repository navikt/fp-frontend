import { render, screen } from '@testing-library/react';

import * as stories from './AktørSakIndex.stories';

const { Default, UgyldigAktørId } = stories;

describe('AktørSakIndex', () => {
  it('skal vise to fagsaker til aktør', async () => {
    render(<Default.Component />);
    expect(await screen.findByText('Espen Utvikler')).toBeInTheDocument();
    expect(screen.getByText(/(35425245)/)).toBeInTheDocument();
    expect(screen.getAllByText(/(123)/)).toHaveLength(2);
  });

  it('skal vise ugyldig aktør', async () => {
    render(<UgyldigAktørId.Component />);
    expect(await screen.findByText('Ugyldig aktørId: 123')).toBeInTheDocument();
  });
});
