import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './MenyNyBehandlingIndex.stories';

const { Default } = stories;

describe('MenyNyBehandlingIndex', () => {
  it('skal opprette ny klagebehandling', async () => {
    const lagNyBehandling = vi.fn();
    const lukkModal = vi.fn();
    render(<Default.Component lagNyBehandling={lagNyBehandling} lukkModal={lukkModal} />);
    expect(await screen.findByText('Opprett ny behandling')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Behandlingstype'), 'BT-003');

    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(lukkModal).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(lagNyBehandling).toHaveBeenCalledTimes(1));
    expect(lagNyBehandling).toHaveBeenNthCalledWith(1, {
      isTilbakekreving: false,
      params: {
        behandlingType: 'BT-003',
        eksternUuid: undefined,
        fagsakYtelseType: 'FP',
        saksnummer: '123',
      },
    });

    expect(screen.queryByRole('checkbox', { hidden: true })).not.toBeInTheDocument();
  });

  it('skal opprette ny førstegangssøknad og krysse av for at den er et resultat av klagebehandling', async () => {
    const lagNyBehandling = vi.fn();
    const lukkModal = vi.fn();
    render(<Default.Component lagNyBehandling={lagNyBehandling} lukkModal={lukkModal} />);
    expect(await screen.findByText('Opprett ny behandling')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Behandlingstype'), 'BT-002');

    await userEvent.click(screen.getByLabelText('Behandlingen opprettes som et resultat av klagebehandling'));

    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(lukkModal).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(lagNyBehandling).toHaveBeenCalledTimes(1));
    expect(lagNyBehandling).toHaveBeenNthCalledWith(1, {
      isTilbakekreving: false,
      params: {
        behandlingType: 'BT-002',
        eksternUuid: undefined,
        fagsakYtelseType: 'FP',
        nyBehandlingEtterKlage: true,
        saksnummer: '123',
      },
    });
  });

  it('skal ikke vise valg for klagebehandling når fagsaken ikke har klagebehandling', async () => {
    render(<Default.Component harKlagebehandling={false} />);
    expect(await screen.findByText('Opprett ny behandling')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Behandlingstype'), 'BT-002');

    expect(
      screen.queryByLabelText('Behandlingen opprettes som et resultat av klagebehandling'),
    ).not.toBeInTheDocument();
  });

  it('skal opprette ny førstegangssøknad og ikke krysse av for at den er et resultat av klagebehandling', async () => {
    const lagNyBehandling = vi.fn();
    const lukkModal = vi.fn();
    render(<Default.Component lagNyBehandling={lagNyBehandling} lukkModal={lukkModal} />);
    expect(await screen.findByText('Opprett ny behandling')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Behandlingstype'), 'BT-002');

    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(lukkModal).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(lagNyBehandling).toHaveBeenCalledTimes(1));
    expect(lagNyBehandling).toHaveBeenNthCalledWith(1, {
      isTilbakekreving: false,
      params: {
        behandlingType: 'BT-002',
        eksternUuid: undefined,
        fagsakYtelseType: 'FP',
        nyBehandlingEtterKlage: undefined,
        saksnummer: '123',
      },
    });
  });

  it('skal velge årsak når en har valgt revurderingsbehandling', async () => {
    const lagNyBehandling = vi.fn();
    const lukkModal = vi.fn();
    render(<Default.Component lagNyBehandling={lagNyBehandling} lukkModal={lukkModal} />);
    expect(await screen.findByText('Opprett ny behandling')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Behandlingstype'), 'BT-004');

    await userEvent.selectOptions(screen.getByLabelText('Behandlingsårsak'), 'RE-KLAG-U-INNTK');

    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(lukkModal).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(lagNyBehandling).toHaveBeenCalledTimes(1));
    expect(lagNyBehandling).toHaveBeenNthCalledWith(1, {
      isTilbakekreving: false,
      params: {
        behandlingType: 'BT-004',
        behandlingArsakType: 'RE-KLAG-U-INNTK',
        eksternUuid: undefined,
        fagsakYtelseType: 'FP',
        saksnummer: '123',
      },
    });
  });

  it('skal gi feilmelding når obligatoriske felter ikke er fylt ut', async () => {
    const lagNyBehandling = vi.fn();
    const lukkModal = vi.fn();
    render(<Default.Component lagNyBehandling={lagNyBehandling} lukkModal={lukkModal} />);
    expect(await screen.findByText('Opprett ny behandling')).toBeInTheDocument();

    await userEvent.click(screen.getByText('OK'));

    expect(await screen.findByText('Feltet må fylles ut')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole('combobox', { hidden: true }), 'BT-004');

    await waitFor(() => expect(screen.queryByText('Feltet må fylles ut')).not.toBeInTheDocument());

    await userEvent.click(screen.getByText('OK'));

    expect(await screen.findByText('Feltet må fylles ut')).toBeInTheDocument();
  });
});
