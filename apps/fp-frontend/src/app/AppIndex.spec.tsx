import { Context as ResponsiveContext } from 'react-responsive';

import { composeStory } from '@storybook/react';
import { screen, waitFor, within } from '@testing-library/react';
import { expect } from 'vitest';

import * as stories from './AppIndex.stories';

const ResponsiveDefault = composeStory(
  stories.Default,
  stories.default,
  {
    decorators: [
      Story => (
        <ResponsiveContext value={{ width: 1000 }}>
          <Story />
        </ResponsiveContext>
      ),
    ],
  },
  'ResponsiveDefault',
);

describe('AppIndex', () => {
  it('skal rendre app med korrekt informasjon', async () => {
    await ResponsiveDefault.run();

    expect(await screen.findByText('Svangerskap, fødsel og adopsjon')).toBeInTheDocument();
    expect(screen.getByText('Sara Saksbehandler')).toBeInTheDocument();

    expect(await screen.findByText('Foreldrepenger', undefined, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('1 - Under behandling')).toBeInTheDocument();
    expect(screen.getByText('Behandlingsmeny')).toBeInTheDocument();

    expect(screen.getByText('Førstegangsbehandling')).toBeInTheDocument();
    expect(screen.getByText('Behandlingsstatus')).toBeInTheDocument();
    expect(screen.getByText('Behandling utredes')).toBeInTheDocument();
    expect(screen.getByText('Resultat')).toBeInTheDocument();
    expect(screen.getByText('Ikke fastsatt')).toBeInTheDocument();
    expect(screen.getByText('Opprettet')).toBeInTheDocument();
    expect(screen.getByText('05.03.2025 kl. 16:42')).toBeInTheDocument();
    const valgtBehandling = within(screen.getByTestId('card-select-selected'));
    expect(valgtBehandling.queryByText('Enhet', { selector: 'dt' })).not.toBeInTheDocument();
    expect(valgtBehandling.queryByText(/^4867 - /)).not.toBeInTheDocument();

    expect(screen.getByText('Ingen faresignaler oppdaget')).toBeInTheDocument();

    expect(screen.getByRole('tab', { name: 'Historikk', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Historikk' })).toBeInTheDocument();
    expect(screen.getByText('Filtrer på behandling')).toBeInTheDocument();
    expect(screen.getByText('Vedlegg er mottatt')).toBeInTheDocument();
    expect(screen.getByText('Behandling er startet')).toBeInTheDocument();

    expect(screen.getByText('Kristine Kalv')).toBeInTheDocument();
    expect(screen.getByText('214871 32273')).toBeInTheDocument();
    expect(screen.getByText('Asbjørn Lemur')).toBeInTheDocument();
    expect(screen.getByText('215283 17364')).toBeInTheDocument();
    expect(screen.getByText(/Født 05.03.2025/)).toBeInTheDocument();

    // Vent til prosesspanel er ferdig lastet
    await waitFor(
      () => {
        expect(screen.queryByText('Venter…')).not.toBeInTheDocument();
      },
      { timeout: 20_000 },
    );

    const prosessMeny = within(await screen.findByTestId('prosess-meny'));
    expect(prosessMeny.getByText('Opplysningsplikt')).toBeInTheDocument();
    expect(prosessMeny.getByText('Inngangsvilkår')).toBeInTheDocument();
    expect(prosessMeny.getByText('Beregning')).toBeInTheDocument();
    expect(prosessMeny.getByText('Uttak')).toBeInTheDocument();
    expect(prosessMeny.getByText('Tilkjent ytelse')).toBeInTheDocument();
    expect(prosessMeny.getByText('Simulering')).toBeInTheDocument();
    expect(prosessMeny.getByText('Vedtak')).toBeInTheDocument();

    const faktaMeny = within(await screen.findByTestId('fakta-meny'));
    expect(faktaMeny.getByText('Fakta om')).toBeInTheDocument();
    expect(faktaMeny.getByText('Saken')).toBeInTheDocument();
    expect(faktaMeny.getByText('Arbeid og inntekt')).toBeInTheDocument();
    expect(faktaMeny.getByText('Inntektsmelding')).toBeInTheDocument();
    expect(faktaMeny.getByText('Ytelser')).toBeInTheDocument();
    expect(faktaMeny.getByText('Fødsel')).toBeInTheDocument();
    expect(faktaMeny.getByText('Medlemskap')).toBeInTheDocument();
    expect(faktaMeny.getByText('Opptjening')).toBeInTheDocument();
    expect(faktaMeny.getByText('Omsorg og rett')).toBeInTheDocument();
    expect(faktaMeny.getByText('Beregning')).toBeInTheDocument();
    expect(faktaMeny.getByText('Uttak')).toBeInTheDocument();
  });
});
