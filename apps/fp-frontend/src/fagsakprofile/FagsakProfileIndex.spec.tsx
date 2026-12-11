import { composeStories } from '@storybook/react';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './FagsakProfileIndex.stories';

import styles from './fagsakProfileIndex.module.css';

const {
  BehandlingErValgt,
  BehandlingErIkkeValgt,
  FptilbakeKodeverkManglar,
  BehandlingMedSnarveger,
  BehandlingMedUtvidedeDetaljer,
} = composeStories(stories);

describe('FagsakProfileIndex', () => {
  it('skal vise en behandling i liste når behandling er valgt', async () => {
    await BehandlingErValgt.run();

    expect(await screen.findByText('Foreldrepenger')).toBeInTheDocument();
    expect(screen.getByText('123 - Under behandling')).toBeInTheDocument();
    expect(screen.getByText('Behandlingsmeny')).toBeInTheDocument();
    expect(screen.getByText('Venter på mulige faresignaler')).toBeInTheDocument();
    expect(screen.getByText('Finn søker andre steder')).toBeInTheDocument();

    expect(screen.getByText('Førstegangsbehandling')).toBeInTheDocument();
    expect(screen.queryByText('Revurdering')).not.toBeInTheDocument();
  });

  it('skal vise plassholderen når ingen behandling er valgt og åpne listen på forespørsel', async () => {
    window.history.replaceState(
      null,
      '',
      '/fagsak/123/behandling/?punkt=uttak&fakta=medlemskap&stotte=historikk#detaljer',
    );
    await BehandlingErIkkeValgt.run();

    expect(await screen.findByText('Foreldrepenger')).toBeInTheDocument();
    expect(screen.getByText('123 - Under behandling')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Velg behandling' })).toBeVisible();
    expect(screen.queryByText('Førstegangsbehandling')).not.toBeInTheDocument();
    expect(screen.queryByText('Revurdering')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Velg behandling' }));

    expect(screen.getByText('Førstegangsbehandling')).toBeInTheDocument();
    expect(screen.getByText('Revurdering')).toBeInTheDocument();

    const rad = within(screen.getByTestId('card-select-option-2'));
    expect(rad.getByRole('link', { name: /^Revurdering/ })).toBeVisible();
    const eksternLenke = rad.getByRole('link', { name: 'Åpne Revurdering i ny fane' });
    const url = new URL(eksternLenke.getAttribute('href') ?? '', window.location.origin);
    expect(url.pathname).toBe('/fagsak/123/behandling/2/');
    expect(url.searchParams.get('punkt')).toBe('default');
    expect(url.searchParams.get('fakta')).toBe('default');
    expect(url.searchParams.get('stotte')).toBe('historikk');
    expect(url.hash).toBe('#detaljer');
    expect(eksternLenke).toHaveAttribute('target', '_blank');
    expect(eksternLenke).toHaveAttribute('rel', 'noopener noreferrer');

    eksternLenke.focus();
    expect(eksternLenke).toHaveFocus();
    await userEvent.click(eksternLenke);

    expect(screen.getByText('Førstegangsbehandling')).toBeInTheDocument();
    expect(screen.getByText('Revurdering')).toBeInTheDocument();
  });

  it('skal vise fagsakprofil og behandlinger når fptilbake-kodeverk ikke kan hentes', async () => {
    await FptilbakeKodeverkManglar.run();

    expect(await screen.findByText('Foreldrepenger')).toBeInTheDocument();
    expect(screen.getByText('123 - Under behandling')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Velg behandling' }));
    expect(screen.getByText('Førstegangsbehandling')).toBeInTheDocument();
    expect(screen.getByText('Tilbakekreving')).toBeInTheDocument();
  });

  it('skal navigere mellom behandlinger med piltaster', async () => {
    await BehandlingErValgt.run();
    const utløser = within(await screen.findByTestId('card-select-selected')).getByRole('button');
    utløser.focus();

    await userEvent.keyboard('{Enter}');

    const rader = screen.getAllByTestId(/^card-select-option-/);
    const første = rader[0]!.querySelector('a, button');
    const andre = rader[1]!.querySelector('a, button');
    expect(document.activeElement).toHaveAttribute('aria-current', 'true');

    await userEvent.keyboard('{Home}');
    expect(første).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(andre).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(første).toHaveFocus();
  });

  it('skal navigere til valgt behandling med standard prosessteg og fakta', async () => {
    window.history.replaceState(
      null,
      '',
      '/fagsak/123/behandling/?punkt=uttak&fakta=medlemskap&stotte=historikk#detaljer',
    );
    await BehandlingErIkkeValgt.run();
    await userEvent.click(await screen.findByRole('button', { name: 'Velg behandling' }));

    await userEvent.click(
      within(screen.getByTestId('card-select-option-2')).getByRole('link', { name: /^Revurdering/ }),
    );

    expect(window.location.pathname).toBe('/fagsak/123/behandling/2/');
    const params = new URLSearchParams(window.location.search);
    expect(params.get('punkt')).toBe('default');
    expect(params.get('fakta')).toBe('default');
    expect(params.get('stotte')).toBe('historikk');
    expect(window.location.hash).toBe('#detaljer');
    expect(screen.queryAllByTestId(/^card-select-option-/)).toHaveLength(0);
  });

  it('skal vise skjult velger og fokusere valgt behandling med B-snarveien', async () => {
    await BehandlingMedUtvidedeDetaljer.run();
    const valgtKort = await screen.findByTestId('card-select-selected');
    const skjultContainer = valgtKort.closest(`.${styles['skjulUtvidetBehandlingDetaljer']}`);
    expect(skjultContainer).toBeInTheDocument();

    await userEvent.keyboard('b');

    expect(skjultContainer).toHaveClass(styles['visUtvidetBehandlingDetaljer']!);
    expect(
      within(await screen.findByTestId('card-select-option-1')).getByRole('link', { name: 'Førstegangsbehandling' }),
    ).toHaveFocus();
  });

  it('skal fokusere valgt rad med B-snarveien når valgt behandling ikke er første rad', async () => {
    await BehandlingMedSnarveger.run();
    await screen.findByText('Førstegangsbehandling');

    await userEvent.keyboard('b');

    const valgtRad = within(await screen.findByTestId('card-select-option-1')).getByRole('link', {
      name: 'Førstegangsbehandling',
    });
    await waitFor(() => expect(valgtRad).toHaveFocus());
    expect(screen.getAllByTestId(/^card-select-option-/)[0]).toHaveAttribute('data-testid', 'card-select-option-2');

    await userEvent.keyboard('{ArrowUp}');

    expect(
      within(screen.getByTestId('card-select-option-2')).getByRole('link', { name: /^Revurdering/ }),
    ).toHaveFocus();

    await userEvent.keyboard('b');

    expect(valgtRad).toHaveFocus();
  });
});
