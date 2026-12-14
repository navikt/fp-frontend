import { createRef } from 'react';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { CardSelectHandle } from './CardSelect';
import * as stories from './CardSelect.stories';

const { Default, Unselected, SingleOption, Empty } = stories;

const mangeValg = Array.from({ length: 10 }, (_, index) => ({
  value: String(index + 1),
  label: `Valg ${index + 1}`,
}));

describe('CardSelect', () => {
  it('skal åpne og fokusere valgt alternativ gjennom fokusgrensesnittet', async () => {
    const ref = createRef<CardSelectHandle>();
    render(<Default.Component ref={ref} />);

    act(() => ref.current?.focusSelected());

    const liste = within(screen.getByRole('list'));
    expect(liste.getByRole('button', { name: 'SMS Til mobil' })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(liste.getByRole('button', { name: 'E-post' })).toHaveFocus();

    act(() => ref.current?.focusSelected());

    expect(liste.getByRole('button', { name: 'SMS Til mobil' })).toHaveFocus();
  });

  it('skal fokusere første alternativ gjennom fokusgrensesnittet når ingen verdi er valgt', () => {
    const ref = createRef<CardSelectHandle>();
    render(<Unselected.Component ref={ref} />);

    act(() => ref.current?.focusSelected());

    expect(within(screen.getByRole('list')).getByRole('button', { name: 'E-post' })).toHaveFocus();
  });

  it('skal fokusere statisk kort gjennom fokusgrensesnittet uten å åpne en meny', () => {
    const ref = createRef<CardSelectHandle>();
    render(<SingleOption.Component ref={ref} value="sms" />);

    act(() => ref.current?.focusSelected());

    expect(screen.getByRole('group', { name: 'SMS' })).toHaveFocus();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('skal nå handlinger i et statisk kort med Tab og venstre/høyre piltast', async () => {
    const epost = {
      value: 'epost',
      ariaLabel: 'E-post',
      label: (
        <div>
          <strong>E-post</strong>
          <button type="button" tabIndex={-1}>
            Vis detaljer
          </button>
        </div>
      ),
    };
    render(<SingleOption.Component options={[epost]} value="epost" />);

    await userEvent.tab();
    const kort = screen.getByRole('group', { name: 'E-post' });
    expect(kort).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Vis detaljer' })).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(kort).toHaveFocus();
  });

  it('skal nå handlinger i det valgte kortet med venstre/høyre piltast uten å åpne menyen', async () => {
    render(<Default.Component value="epost" />);
    const kort = within(screen.getByTestId('card-select-selected'));

    await userEvent.tab();
    expect(kort.getByRole('button', { name: /^E-post/ })).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(kort.getByRole('button', { name: 'Vis detaljer' })).toHaveFocus();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();

    await userEvent.keyboard('{ArrowLeft}');
    expect(kort.getByRole('button', { name: /^E-post/ })).toHaveFocus();
  });

  it('skal ikke gi et statisk kort uten handlinger en tabulatorstopp', async () => {
    render(<SingleOption.Component value="sms" />);

    await userEvent.tab();

    expect(screen.getByRole('group', { name: 'SMS' })).not.toHaveFocus();
  });

  it('skal begrense menyen til tilgjengelig plass og oppdatere grensen når vinduet endres', async () => {
    render(<Default.Component />);
    const felt = screen.getByTestId('card-select-selected');
    const målFelt = vi.spyOn(felt, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 50, 500, 100));

    await userEvent.click(within(screen.getByTestId('card-select-selected')).getByRole('button'));

    const meny = screen.getByRole('list').parentElement;
    expect(meny).toHaveStyle({ '--card-select-available-height': `${window.innerHeight - 166}px` });

    målFelt.mockReturnValue(new DOMRect(0, window.innerHeight - 200, 500, 100));
    fireEvent.resize(window);

    expect(meny).toHaveStyle({ '--card-select-available-height': `${window.innerHeight - 216}px` });
    målFelt.mockRestore();
  });

  it.each([undefined, 'ukjent'])('skal vise plassholderen for verdien %s og velge med tastaturet', async value => {
    const onChange = vi.fn();
    render(<Unselected.Component value={value} onChange={onChange} />);
    expect(screen.getByText('Hvordan vil du bli varslet?')).toBeVisible();
    expect(screen.queryByText('Ingen kontaktmåter er tilgjengelige')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    screen.getByRole('button', { name: /Velg kontaktmåte/ }).focus();

    await userEvent.keyboard('{Enter}');

    const liste = within(screen.getByRole('list'));
    expect(liste.getByText('Varsel i innboksen')).toBeVisible();
    expect(liste.getByRole('button', { name: 'E-post' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(liste.getByRole('button', { name: 'Vis detaljer' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(liste.getByRole('button', { name: 'E-post' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'SMS Til mobil' })).toHaveFocus();
    expect(screen.queryByText('Hvordan vil du bli varslet?')).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledExactlyOnceWith('sms');

    await userEvent.click(within(screen.getByTestId('card-select-selected')).getByRole('button'));
    await userEvent.click(within(screen.getByRole('list')).getByRole('button', { name: 'SMS Til mobil' }));

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it.each([
    { tast: '{ArrowDown}', valg: 'Valg 3' },
    { tast: '{ArrowUp}', valg: 'Valg 3' },
  ])('skal åpne listen med $tast og fokusere $valg', async ({ tast, valg }) => {
    render(<Default.Component options={mangeValg} value="3" />);
    screen.getByRole('button', { name: 'Valg 3' }).focus();

    await userEvent.keyboard(tast);

    expect(within(screen.getByRole('list')).getByRole('button', { name: valg })).toHaveFocus();
  });

  it.each(['Home', 'End', 'PageUp', 'PageDown'])('skal ikke åpne en lukket liste eller hindre rulling med %s', key => {
    render(<Default.Component options={mangeValg} value="3" />);
    const utløser = screen.getByRole('button', { name: 'Valg 3' });

    const ikkeHindret = fireEvent.keyDown(utløser, { key });

    expect(ikkeHindret).toBe(true);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('skal bli stående på første valg med pil opp', async () => {
    render(<Default.Component />);
    screen.getByRole('button', { name: 'SMS Til mobil' }).focus();
    await userEvent.keyboard('{ArrowUp}');
    const liste = within(screen.getByRole('list'));
    expect(liste.getByRole('button', { name: 'SMS Til mobil' })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}{ArrowUp}');

    expect(liste.getByRole('button', { name: 'E-post' })).toHaveFocus();
  });

  it('skal flytte seks valg med PageUp og PageDown uten å gå utenfor listen', async () => {
    render(<Unselected.Component options={mangeValg} />);
    screen.getByRole('button', { name: /Velg kontaktmåte/ }).focus();
    await userEvent.keyboard('{ArrowDown}');
    const liste = within(screen.getByRole('list'));

    await userEvent.keyboard('{PageDown}');
    expect(liste.getByRole('button', { name: 'Valg 7' })).toHaveFocus();
    await userEvent.keyboard('{PageDown}');
    expect(liste.getByRole('button', { name: 'Valg 10' })).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    expect(liste.getByRole('button', { name: 'Valg 4' })).toHaveFocus();
    await userEvent.keyboard('{PageUp}{PageUp}');
    expect(liste.getByRole('button', { name: 'Valg 1' })).toHaveFocus();
  });

  it('skal gå gjennom valgene med Tab og lukke menyen når fokus forlater den', async () => {
    render(
      <>
        <Default.Component />
        <button type="button">Etter velgeren</button>
      </>,
    );
    await userEvent.click(within(screen.getByTestId('card-select-selected')).getByRole('button'));
    const liste = within(screen.getByRole('list'));
    liste.getByRole('button', { name: 'E-post' }).focus();

    await userEvent.tab();
    expect(liste.getByRole('button', { name: 'SMS Til mobil' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Etter velgeren' })).toHaveFocus();
  });

  it('skal kunne velge det eneste alternativet fra plassholderen og deretter vise et statisk kort', async () => {
    render(
      <>
        <SingleOption.Component />
        <button type="button">Etter velgeren</button>
      </>,
    );
    screen.getByRole('button', { name: /Velg kontaktmåte/ }).focus();

    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(screen.getByText('SMS')).toBeVisible();
    const valgtKort = screen.getByRole('group', { name: 'SMS' });
    expect(valgtKort).toHaveFocus();
    expect(valgtKort).toHaveAttribute('tabindex', '-1');
    expect(within(valgtKort).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();

    await userEvent.tab();

    expect(screen.getByRole('button', { name: 'Etter velgeren' })).toHaveFocus();
  });

  it('skal vise egen tomtilstand uten plassholder eller nedtrekk når alternativene mangler', () => {
    render(<Empty.Component open />);
    expect(screen.getByText('Ingen kontaktmåter er tilgjengelige')).toBeVisible();
    expect(screen.queryByText('Hvordan vil du bli varslet?')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
