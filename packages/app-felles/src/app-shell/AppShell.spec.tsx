import { MemoryRouter } from 'react-router';

import { fireEvent, render, screen } from '@testing-library/react';

import { ErrorType } from '../restApiError/errorType';
import { RestApiErrorProvider } from '../restApiError/RestApiErrorContext';
import { AppShell, useAppShell } from './AppShell';

const Innhold = () => {
  const { shouldRenderHome } = useAppShell();
  return shouldRenderHome ? <div>Forside</div> : null;
};

describe('AppShell', () => {
  it('skal fjerne feilsiden og vise forsiden når en klikker på lenken ved 403', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <RestApiErrorProvider
          initialState={{ errors: [{ type: ErrorType.REQUEST_FORBIDDEN, message: 'Ingen tilgang' }] }}
        >
          <AppShell>
            <Innhold />
          </AppShell>
        </RestApiErrorProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Du har ikke tilgang til å slå opp denne personen')).toBeInTheDocument();
    expect(screen.queryByText('Forside')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Gå til forsiden' }));

    expect(await screen.findByText('Forside')).toBeInTheDocument();
    expect(screen.queryByText('Du har ikke tilgang til å slå opp denne personen')).not.toBeInTheDocument();
  });
});
