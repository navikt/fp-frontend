import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { lagFagsakBehandling } from '@navikt/fp-storybook-utils';

import * as stories from './BehandlingVelgerSakIndex.stories';

const {
  IngenBehandlinger,
  EnBehandling,
  AlleBehandlinger,
  KlageOgKlageTilbakekreving,
  TilbakekrevingUtenFptilbakeKodeverk,
} = stories;

describe('BehandlingVelgerSakIndex', () => {
  it('skal vise klage tilbakekreving som egen behandlingstittel', () => {
    render(<KlageOgKlageTilbakekreving.Component />);
    const liste = within(screen.getByRole('list'));
    expect(liste.getByRole('link', { name: 'Klage' })).toBeInTheDocument();
    expect(liste.getByRole('link', { name: 'Klage tilbakekreving' })).toBeInTheDocument();
  });

  it('skal beskrive dato og resultat på kort og utløser når behandlinger har samme navn', () => {
    render(<AlleBehandlinger.Component behandlingUuid="1" skalViseAlleBehandlinger />);
    const første = within(screen.getByTestId('card-select-option-1')).getByRole('link', {
      name: 'Førstegangsbehandling',
    });
    const siste = within(screen.getByTestId('card-select-option-4')).getByRole('link', {
      name: 'Førstegangsbehandling',
    });
    const utløser = within(screen.getByTestId('card-select-selected')).getByRole('button', {
      name: 'Førstegangsbehandling',
    });

    expect(første).toHaveAccessibleDescription(/02\.08\.2017/);
    expect(første).toHaveAccessibleDescription(/Resultat/);
    expect(siste).toHaveAccessibleDescription(/12\.07\.2017/);
    expect(siste).toHaveAccessibleDescription(/Resultat/);
    expect(utløser).toHaveAccessibleDescription(/02\.08\.2017/);
  });

  it('skal vise kun en behandling når behandlingslisten ikke er ekspandert', async () => {
    render(<AlleBehandlinger.Component />);
    expect(await screen.findByText('Revurdering')).toBeInTheDocument();
    expect(screen.queryAllByTestId(/^card-select-option-/)).toHaveLength(0);
    expect(screen.getByTestId('card-select-selected')).toHaveTextContent('Revurdering');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    const utløser = hentUtløser();
    expect(utløser).toHaveAttribute('aria-expanded', 'false');
    expect(utløser).toHaveAccessibleDescription(/^Åpne behandlingsliste/);
    expect(screen.getByText('Behandlingsstatus')).toBeInTheDocument();
    expect(screen.queryByText('Avsluttet')).not.toBeInTheDocument();
    expect(screen.queryByText('Resultat')).not.toBeInTheDocument();
    expect(screen.queryByText('-')).not.toBeInTheDocument();
    expect(screen.getAllByText('Opprettet')).toHaveLength(2);
    expect(screen.getByText(/02.10.2017/)).toBeInTheDocument();
    const enhet = screen.getByText('Enhet', { selector: 'dt' }).nextElementSibling;
    expect(enhet).toHaveTextContent('4812 - Nav familie- og pensjonsytelser Bergen');
    expect(enhet).toBeVisible();
  });

  it.each([
    { type: 'BT-003', enhet: '4867', synlig: false },
    { type: 'BT-002', enhet: '4867', synlig: false },
    { type: 'BT-003', enhet: '4812', synlig: true },
    { type: 'BT-002', enhet: '4812', synlig: true },
  ] as const)('skal styre enhetsvisning etter enhetsnummer for $type/$enhet', ({ type, enhet, synlig }) => {
    const behandlinger = [
      lagFagsakBehandling({ uuid: '3', type, behandlendeEnhetId: enhet }),
      lagFagsakBehandling({ uuid: '1' }),
    ];
    render(<AlleBehandlinger.Component behandlinger={behandlinger} skalViseAlleBehandlinger />);

    for (const innhold of [
      within(screen.getByTestId('card-select-selected')),
      within(screen.getByTestId('card-select-option-3')),
    ]) {
      const antall = synlig ? 1 : 0;
      expect(innhold.queryAllByText('Enhet', { selector: 'dt' })).toHaveLength(antall);
      expect(innhold.queryAllByText(new RegExp(`^${enhet} - `))).toHaveLength(antall);
    }
    expect(within(screen.getByTestId('card-select-option-1')).getByText(/4820 - /)).toBeVisible();
  });

  it('skal ekspandere behandlingslisten og da vise alle behandlinger', async () => {
    render(<AlleBehandlinger.Component behandlingUuid="1" />);
    expect(await screen.findByText('Førstegangsbehandling')).toBeInTheDocument();

    await userEvent.click(hentUtløser());

    expect(await screen.findByText('Revurdering')).toBeInTheDocument();
    expect(screen.getByText('Dokumentinnsyn')).toBeInTheDocument();
    expect(screen.getAllByText('Førstegangsbehandling')).toHaveLength(3);
  });

  it('skal vise at ingen behandlinger er opprettet', async () => {
    render(<IngenBehandlinger.Component />);
    expect(await screen.findByText('Ingen behandlinger er opprettet')).toBeInTheDocument();
    expect(screen.queryByText('Velg behandling')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('skal bare markere valgt behandling i menyen, ikke feltet over', async () => {
    render(<AlleBehandlinger.Component behandlingUuid="1" />);

    const valgtBehandling = screen.getByTestId('card-select-selected');
    expect(valgtBehandling.querySelector('[data-pressed]')).toBeNull();
    const åpneKnapp = screen.getByRole('button', { name: 'Førstegangsbehandling' });
    expect(åpneKnapp).toHaveAttribute('aria-expanded', 'false');
    expect(åpneKnapp).toHaveAttribute('aria-controls', screen.getByRole('list', { hidden: true }).id);

    await userEvent.click(åpneKnapp);

    const aktivBoks = screen.getByTestId('card-select-option-1').querySelector('[data-pressed]');
    expect(aktivBoks).toHaveAttribute('data-pressed', 'true');
    expect(aktivBoks).toHaveAttribute('data-color', 'accent');
    expect(valgtBehandling.querySelector('[data-pressed]')).toBeNull();
    expect(screen.getByTestId('card-select-option-2').querySelector('[data-pressed]')).toBeNull();
    expect(åpneKnapp).toHaveAttribute('aria-expanded', 'true');
    expect(åpneKnapp).toHaveAccessibleDescription(/^Lukk behandlingsliste/);

    await userEvent.click(åpneKnapp);

    expect(screen.queryByTestId('card-select-option-1')).not.toBeInTheDocument();
    expect(valgtBehandling.querySelector('[data-pressed]')).toBeNull();
  });

  it('skal bare vise lenke til nytt vindu for andre behandlinger uten å endre behandlingslisten', async () => {
    render(<AlleBehandlinger.Component behandlingUuid="1" />);

    expect(screen.queryByRole('link', { name: /i ny fane$/ })).not.toBeInTheDocument();
    await userEvent.click(hentUtløser());

    const rader = screen.getAllByTestId(/^card-select-option-/);
    expect(rader).toHaveLength(4);
    expect(
      within(screen.getByTestId('card-select-option-1')).queryByRole('link', {
        name: /i ny fane$/,
      }),
    ).not.toBeInTheDocument();

    for (const rad of rader.filter(behandlingRad => behandlingRad.dataset['testid'] !== 'card-select-option-1')) {
      const uuid = rad.dataset['testid']?.replace('card-select-option-', '');
      const lenke = within(rad).getByRole('link', { name: /i ny fane$/ });
      expect(lenke).toHaveAttribute('href', `/fagsak/123/behandling/${uuid}/?punkt=default&fakta=default`);
      expect(lenke).toHaveAttribute('target', '_blank');
      expect(lenke).toHaveAttribute('rel', 'noopener noreferrer');
      expect(lenke.closest('button')).toBeNull();

      await userEvent.click(lenke);

      expect(screen.getAllByTestId(/^card-select-option-/)).toHaveLength(4);
    }
  });

  it('skal ha én knapp i feltet som åpner og lukker listen', async () => {
    render(<AlleBehandlinger.Component behandlingUuid="1" />);

    const valgtBehandling = within(screen.getByTestId('card-select-selected'));
    const utløser = valgtBehandling.getByRole('button');
    expect(utløser).toHaveAccessibleName('Førstegangsbehandling');
    expect(utløser).toHaveAccessibleDescription(/^Åpne behandlingsliste/);

    await userEvent.click(utløser);
    expect(screen.getAllByTestId(/^card-select-option-/)).toHaveLength(4);
    expect(utløser).toHaveAttribute('aria-expanded', 'true');
    expect(utløser).toHaveAccessibleDescription(/^Lukk behandlingsliste/);
    expect(utløser).toHaveFocus();
    expect(valgtBehandling.getAllByRole('button')).toHaveLength(1);

    await userEvent.keyboard('{Enter}');
    expect(screen.queryAllByTestId(/^card-select-option-/)).toHaveLength(0);
    expect(utløser).toHaveAttribute('aria-expanded', 'false');
    expect(utløser).toHaveFocus();

    await userEvent.keyboard(' ');
    expect(screen.getAllByTestId(/^card-select-option-/)).toHaveLength(4);
  });

  it.each([
    { utløser: 'Førstegangsbehandling', tast: '{Enter}', uuid: '1' },
    { utløser: 'Førstegangsbehandling', tast: ' ', uuid: '1' },
    { utløser: 'Revurdering', tast: ' ', uuid: '3' },
    { utløser: 'Revurdering', tast: '{Enter}', uuid: '3' },
  ])('skal fokusere valgt behandling ved åpning med $tast fra $utløser', async ({ utløser, tast, uuid }) => {
    render(<AlleBehandlinger.Component behandlingUuid={uuid} />);
    const valgtKnapp = within(screen.getByTestId('card-select-selected')).getByRole('button', {
      name: /Revurdering|Førstegangsbehandling/,
    });
    screen.getByRole('button', { name: new RegExp(utløser) }).focus();

    await userEvent.keyboard(tast);

    const valgtRad = screen.getByTestId(`card-select-option-${uuid}`);
    expect(within(valgtRad).getByRole('link', { name: new RegExp(`^${utløser}`) })).toHaveFocus();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(valgtKnapp).toHaveFocus();
  });

  it('skal åpne med pil ned på valgt behandling og navigere med piltaster og Home/End', async () => {
    render(<AlleBehandlinger.Component behandlingUuid="1" />);
    screen.getByRole('button', { name: 'Førstegangsbehandling' }).focus();

    await userEvent.keyboard('{ArrowDown}');

    const rader = screen.getAllByTestId(/^card-select-option-/);
    const første = within(rader[0]!).getByRole('link', { name: /^Revurdering/ });
    const andre = within(rader[1]!).getByRole('link', { name: /^Førstegangsbehandling/ });
    const tredje = within(rader[2]!).getByRole('link', { name: /^Dokumentinnsyn/ });
    const siste = within(rader[3]!).getByRole('link', { name: /^Førstegangsbehandling/ });
    const valgt = within(screen.getByTestId('card-select-option-1')).getByRole('link', {
      name: /^Førstegangsbehandling/,
    });
    expect(valgt).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(første).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(
      within(rader[0]!).getByRole('link', { name: 'Åpne Revurdering - Ny inntektsmelding i ny fane' }),
    ).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(første).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowDown}');
    expect(andre).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(tredje).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(andre).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(siste).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(siste).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(tredje).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(første).toHaveFocus();

    await userEvent.keyboard('{Enter}');

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByTestId('card-select-selected')).toHaveTextContent('Revurdering');
  });

  it('skal ikke vise lenke til nytt vindu når saken bare har den aktive behandlingen', () => {
    render(<EnBehandling.Component />);

    expect(screen.queryByRole('link', { name: /i ny fane$/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('group')).toHaveAttribute('aria-current', 'true');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('skal vise plassholder og la den eneste behandlingen velges fra nedtrekket', async () => {
    render(<EnBehandling.Component behandlingUuid={undefined} />);

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText('Førstegangsbehandling')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Velg behandling' }));

    expect(screen.getByRole('list')).toBeVisible();
    const rad = screen.getByTestId('card-select-option-1');
    expect(rad).toBeVisible();
    const velgKnapp = within(rad).getByRole('link', { name: 'Førstegangsbehandling' });

    await userEvent.click(velgKnapp);

    expect(screen.getByTestId('card-select-selected')).toHaveTextContent('Førstegangsbehandling');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('skal velge behandling ved vanlig klikk på kortet uten å følge lenken', async () => {
    render(<AlleBehandlinger.Component skalViseAlleBehandlinger />);
    const kort = within(screen.getByTestId('card-select-option-2')).getByRole('link', { name: /^Dokumentinnsyn/ });
    expect(kort).toHaveAttribute('href', '/fagsak/123/behandling/2/?punkt=default&fakta=default');
    const klikk = new MouseEvent('click', { bubbles: true, cancelable: true });

    kort.dispatchEvent(klikk);

    expect(klikk.defaultPrevented).toBe(true);
    expect(await screen.findByTestId('card-select-selected')).toHaveTextContent('Dokumentinnsyn');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it.each(['metaKey', 'ctrlKey'] as const)('skal la nettleseren åpne behandlingen i ny fane ved klikk med %s', tast => {
    render(<AlleBehandlinger.Component skalViseAlleBehandlinger />);
    const kort = within(screen.getByTestId('card-select-option-2')).getByRole('link', { name: /^Dokumentinnsyn/ });
    const klikk = new MouseEvent('click', { bubbles: true, cancelable: true, [tast]: true });

    kort.dispatchEvent(klikk);

    expect(klikk.defaultPrevented).toBe(false);
    expect(screen.getByTestId('card-select-selected')).toHaveTextContent('Revurdering');
    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('skal kunne velge en annen behandling med tastaturet', async () => {
    render(<AlleBehandlinger.Component skalViseAlleBehandlinger />);

    screen.getByRole('link', { name: /^Dokumentinnsyn/ }).focus();

    await userEvent.keyboard('{Enter}');

    expect(screen.queryAllByTestId(/^card-select-option-/)).toHaveLength(0);
    expect(screen.getByTestId('card-select-selected')).toHaveTextContent('Dokumentinnsyn');
    expect(screen.getByRole('button', { name: /Dokumentinnsyn/ })).toHaveAttribute('aria-expanded', 'false');
  });

  it('skal vise gjeldende vedtak som synlig tekst bare på riktig behandling', () => {
    render(<AlleBehandlinger.Component skalViseAlleBehandlinger />);

    expect(screen.getAllByText('Gjeldende vedtak')).toHaveLength(1);
    expect(within(screen.getByTestId('card-select-option-1')).getByText('Gjeldende vedtak')).toBeVisible();
    expect(within(screen.getByTestId('card-select-option-4')).queryByText('Gjeldende vedtak')).not.toBeInTheDocument();
    expect(
      within(screen.getByTestId('card-select-selected')).getByRole('button', { name: /Revurdering/ }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('card-select-option-1').querySelector('[data-pressed]')).toBeNull();
  });

  it('skal bare vise avsluttet når behandlingen har en avsluttet dato', () => {
    render(<AlleBehandlinger.Component skalViseAlleBehandlinger />);

    expect(within(screen.getByTestId('card-select-option-3')).queryByText('Avsluttet')).not.toBeInTheDocument();
    expect(within(screen.getByTestId('card-select-option-1')).getAllByText('Avsluttet')).toHaveLength(2);
    expect(within(screen.getByTestId('card-select-option-1')).getByText(/03.08.2017/)).toBeInTheDocument();
  });

  it('skal beholde valgt behandling over menyen og vise alle valg med nyeste først', async () => {
    render(<AlleBehandlinger.Component behandlingUuid="1" />);
    expect(await screen.findByText('Førstegangsbehandling')).toBeInTheDocument();

    await userEvent.click(hentUtløser());

    expect(await screen.findByText('Revurdering')).toBeInTheDocument();

    expect(screen.getByTestId('card-select-selected')).toHaveTextContent('Førstegangsbehandling');
    const alleRader = screen.getAllByTestId(/^card-select-option-/);
    expect(alleRader.length).toBe(4);
    expect(alleRader[0]!).toHaveTextContent(/Opprettet02.10.2017/);
    expect(alleRader[1]!).toHaveTextContent(/Opprettet02.08.2017/);
    expect(alleRader[2]!).toHaveTextContent(/Opprettet01.08.2017/);
    expect(alleRader[3]!).toHaveTextContent(/Opprettet12.07.2017/);
  });

  it('skal vise tilbakekrevingsbehandling med fpsak-kodeverk når fptilbake-kodeverk mangler', async () => {
    render(<TilbakekrevingUtenFptilbakeKodeverk.Component />);
    expect(await screen.findByText('Tilbakekreving')).toBeInTheDocument();
    expect(screen.getByText('Behandling utredes')).toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('skal lukke menyen uten navigasjon når valgt behandling velges på nytt', async () => {
    render(<AlleBehandlinger.Component skalViseAlleBehandlinger />);

    const utløser = within(screen.getByTestId('card-select-selected')).getByRole('button', { name: /Revurdering/ });
    const valgtRad = within(screen.getByTestId('card-select-option-3'));
    const velgKnapp = valgtRad.getByRole('link', { name: /^Revurdering/ });
    expect(velgKnapp).toHaveAttribute('aria-current', 'true');
    expect(velgKnapp).not.toHaveAttribute('aria-expanded');
    velgKnapp.focus();

    await userEvent.keyboard('{Enter}');

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByTestId('card-select-selected')).toHaveTextContent('Revurdering');
    expect(utløser).toHaveAttribute('aria-expanded', 'false');
    expect(utløser).toHaveFocus();
  });

  it('skal lukke menyen med Escape og flytte fokus tilbake til feltet', async () => {
    render(<AlleBehandlinger.Component skalViseAlleBehandlinger />);

    screen.getByRole('link', { name: /^Dokumentinnsyn/ }).focus();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(
      within(screen.getByTestId('card-select-selected')).getByRole('button', { name: /Revurdering/ }),
    ).toHaveFocus();
  });

  it('skal lukke menyen ved klikk utenfor og beholde fokus på det som klikkes', async () => {
    render(
      <>
        <AlleBehandlinger.Component />
        <button type="button">Utenfor</button>
      </>,
    );
    await userEvent.click(hentUtløser());
    screen.getByRole('link', { name: /^Dokumentinnsyn/ }).focus();

    await userEvent.click(screen.getByRole('button', { name: 'Utenfor' }));

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Utenfor' })).toHaveFocus();
  });

  it('skal gå gjennom behandlingene med Tab uten ikonlenkene og lukke menyen etter siste', async () => {
    render(
      <>
        <AlleBehandlinger.Component skalViseAlleBehandlinger />
        <button type="button">Utenfor</button>
      </>,
    );
    within(screen.getByTestId('card-select-option-3'))
      .getByRole('link', { name: /^Revurdering/ })
      .focus();

    await userEvent.tab();
    expect(
      within(screen.getByTestId('card-select-option-1')).getByRole('link', { name: /^Førstegangsbehandling/ }),
    ).toHaveFocus();
    await userEvent.tab();
    expect(
      within(screen.getByTestId('card-select-option-2')).getByRole('link', { name: /^Dokumentinnsyn/ }),
    ).toHaveFocus();
    await userEvent.tab();
    expect(
      within(screen.getByTestId('card-select-option-4')).getByRole('link', { name: /^Førstegangsbehandling/ }),
    ).toHaveFocus();

    await userEvent.tab();

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Utenfor' })).toHaveFocus();
  });

  it('skal åpne listen fra plassholderen med piltast og bruke Tab til å forlate listen', async () => {
    render(
      <>
        <button type="button">Før listen</button>
        <AlleBehandlinger.Component behandlingUuid={undefined} />
        <button type="button">Etter listen</button>
      </>,
    );

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Før listen' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Velg behandling' })).toHaveFocus();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}');
    expect(
      within(screen.getByTestId('card-select-option-3')).getByRole('link', { name: /^Revurdering/ }),
    ).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(
      within(screen.getByTestId('card-select-option-4')).getByRole('link', { name: /^Førstegangsbehandling/ }),
    ).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Etter listen' })).toHaveFocus();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

const hentUtløser = () => within(screen.getByTestId('card-select-selected')).getByRole('button');
