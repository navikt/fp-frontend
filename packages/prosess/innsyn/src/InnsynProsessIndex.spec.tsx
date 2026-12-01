import { composeStories } from '@storybook/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './InnsynProsessIndex.stories';

const { PanelForVurderingAvInnsyn, MedFeltFeilFraServer } = composeStories(stories);

describe('InnsynProsessIndex', () => {
  it('skal fylle ut og så bekrefte avslått innsyn', async () => {
    const lagre = vi.fn();

    render(<PanelForVurderingAvInnsyn submitCallback={lagre} />);

    expect(await screen.findByText('Innsynsbehandling')).toBeInTheDocument();
    expect(screen.getByText('Følg manuelle rutiner for innsynsbehandling')).toBeInTheDocument();

    const datoMottattKravInput = screen.getByLabelText('Dato for mottatt krav om innsyn');
    await userEvent.clear(datoMottattKravInput);
    await userEvent.type(datoMottattKravInput, '23.12.2021');
    fireEvent.blur(datoMottattKravInput);

    expect(screen.getByText('Velg innsynsdokumentasjon til søker')).toBeInTheDocument();
    expect(screen.getByText('Dette er et dokument')).toBeInTheDocument();
    expect(screen.getByText('Dette er et annet dokument')).toBeInTheDocument();
    expect(screen.getByText('Dette er et internt dokument')).toBeInTheDocument();

    const vurderingInput = screen.getByLabelText('Vurdering');
    await userEvent.type(vurderingInput, 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));
    expect(await screen.findByText('Feltet må fylles ut')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Avslått innsyn'));

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en vurdering',
      innsynDokumenter: [
        {
          dokumentId: '3',
          fikkInnsyn: false,
          journalpostId: '2',
        },
        {
          dokumentId: '5',
          fikkInnsyn: false,
          journalpostId: '4',
        },
        {
          dokumentId: '7',
          fikkInnsyn: false,
          journalpostId: '6',
        },
      ],
      innsynResultatType: 'AVVIST',
      kode: '5037',
      mottattDato: '2021-12-23',
      sattPåVent: false,
    });
    expect(lagre.mock.calls[0]![0]).not.toHaveProperty('fristDato');
  });

  it('skal ikke sende sett på vent eller frist når resultat endres fra innvilget til avslått', async () => {
    const lagre = vi.fn();

    render(<PanelForVurderingAvInnsyn submitCallback={lagre} />);

    expect(await screen.findByText('Innsynsbehandling')).toBeInTheDocument();

    const datoMottattKravInput = screen.getByLabelText('Dato for mottatt krav om innsyn');
    await userEvent.clear(datoMottattKravInput);
    await userEvent.type(datoMottattKravInput, '23.12.2021');
    fireEvent.blur(datoMottattKravInput);

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Innvilget innsyn'));
    await userEvent.click(screen.getByText('Sett behandling på vent i påvente av skanning'));
    expect(screen.getByText('Sett behandling på vent')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Avslått innsyn'));
    expect(screen.queryByText('Sett behandling på vent')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        innsynResultatType: 'AVVIST',
        sattPåVent: false,
      }),
    );
    expect(lagre.mock.calls[0]![0]).not.toHaveProperty('fristDato');
  });

  it('skal ekspandere liste med vedtaksdokumenter', async () => {
    render(<PanelForVurderingAvInnsyn />);

    expect(await screen.findByText('Innsynsbehandling')).toBeInTheDocument();

    const ekspanderKnapp = screen.getByRole('button', { name: 'Vedtaksdokumentasjon på saken (2)' });
    expect(ekspanderKnapp).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(ekspanderKnapp);

    expect(ekspanderKnapp).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('01.01.2019')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Førstegangsbehandling' })).toBeInTheDocument();
  });

  it('skal fylle ut og så bekrefte innvilget innsyn', async () => {
    const lagre = vi.fn();

    render(<PanelForVurderingAvInnsyn submitCallback={lagre} />);

    expect(await screen.findByText('Innsynsbehandling')).toBeInTheDocument();

    const datoMottattKravInput = screen.getByLabelText('Dato for mottatt krav om innsyn');
    await userEvent.clear(datoMottattKravInput);
    await userEvent.type(datoMottattKravInput, '23.12.2021');
    fireEvent.blur(datoMottattKravInput);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Velg alle dokumenter' }));

    const vurderingInput = screen.getByLabelText('Vurdering');
    await userEvent.type(vurderingInput, 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Innvilget innsyn'));

    await userEvent.click(screen.getByText('Sett behandling på vent i påvente av skanning'));

    const sattPaVentFristInput = screen.getByLabelText('Behandling blir satt på vent med frist');
    await userEvent.clear(sattPaVentFristInput);
    await userEvent.type(sattPaVentFristInput, '29.12.2021');
    fireEvent.blur(sattPaVentFristInput);

    await userEvent.click(screen.getByText('Sett behandling på vent'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en vurdering',
      fristDato: '2021-12-29',
      innsynDokumenter: [
        {
          dokumentId: '3',
          fikkInnsyn: true,
          journalpostId: '2',
        },
        {
          dokumentId: '5',
          fikkInnsyn: true,
          journalpostId: '4',
        },
        {
          dokumentId: '7',
          fikkInnsyn: true,
          journalpostId: '6',
        },
      ],
      innsynResultatType: 'INNV',
      kode: '5037',
      mottattDato: '2021-12-23',
      sattPåVent: true,
    });
  });

  it('skal vise feil fra server på feltet og samlet for feil uten felt', async () => {
    render(<MedFeltFeilFraServer />);

    expect(await screen.findByText('Frist må være satt')).toBeInTheDocument();
    expect(screen.getByLabelText('Behandling blir satt på vent med frist')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Noe annet er feil')).toBeInTheDocument();
  });
});
