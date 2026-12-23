import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './TilkjentYtelseProsessIndex.stories';

const {
  UtenAksjonspunkt,
  UtførtAksjonspunkt,
  MedPeriodeUtenDagsats,
  MedAvslåttPeriodeUtenDagsats,
  MedFeriepengegrunnlagFlereÅrOgAndeler,
} = stories;

describe('TilkjentYtelseProsessIndex', () => {
  it('skal samle feriepengegrunnlaget i én tabell med opptjeningsår over tilhørende andeler', async () => {
    render(<MedFeriepengegrunnlagFlereÅrOgAndeler.Component />);

    const panel = screen.getByRole('region', { name: 'Feriepengegrunnlag' });
    await userEvent.click(within(panel).getByRole('button', { name: 'Vis mer' }));

    const tabell = screen.getByRole('table', { name: 'Feriepengegrunnlag' });
    const årsceller = within(tabell).getAllByRole('rowheader');
    expect(årsceller).toHaveLength(3);
    expect(årsceller[0]).toHaveTextContent('2018');
    expect(årsceller[0]).toHaveAttribute('rowspan', '2');
    expect(årsceller[0]).toHaveAttribute('scope', 'rowgroup');
    expect(årsceller[1]).toHaveTextContent('2019');
    expect(årsceller[1]).toHaveAttribute('rowspan', '2');
    expect(årsceller[2]).toHaveTextContent('2020');
    expect(årsceller[2]).toHaveAttribute('rowspan', '1');

    const rader = within(tabell).getAllByRole('row');
    expect(rader).toHaveLength(6);
    const andelsceller = within(rader[1]!).getAllByRole('cell');
    expect(andelsceller[1]).toHaveTextContent(/12\s*000\s*kr/);
    expect(andelsceller[2]).toHaveTextContent(/8\s*000\s*kr/);
    expect(within(rader[5]!).getAllByRole('cell')[2]).toHaveTextContent(/11\s*000\s*kr/);
  });

  it('skal bruke felles tidslinjekontroller uten å endre valgt beregningsperiode', async () => {
    render(<UtenAksjonspunkt.Component />);

    await userEvent.click(screen.getByRole('button', { name: /fra 01\.01\.2018/ }));

    const forrige = screen.getByRole('button', { name: 'Scroll til venstre' });
    const neste = screen.getByRole('button', { name: 'Scroll til høyre' });
    const valgtPeriode = within(screen.getByRole('region', { name: 'Detaljer for valgt periode' })).getByText(
      '01.01.2018 - 10.01.2019',
    );
    expect(forrige).toBeDisabled();
    expect(neste).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Zoom inn' }));

    expect(forrige).toBeEnabled();
    expect(neste).toBeEnabled();

    await userEvent.click(neste);

    expect(neste).toBeDisabled();
    expect(valgtPeriode).toBeInTheDocument();

    await userEvent.click(forrige);
    await userEvent.click(screen.getByRole('button', { name: 'Zoom ut' }));

    expect(forrige).toBeDisabled();
    expect(neste).toBeDisabled();
    expect(valgtPeriode).toBeInTheDocument();
  });

  it('skal beholde sluttdatojusteringen ved zoom av en periode til og med månedsslutt', async () => {
    const perioder = UtenAksjonspunkt.composed.args.beregningresultat.perioder
      ?.slice(0, 1)
      .map(periode => ({ ...periode, fom: '2019-01-01', tom: '2019-03-31' }));
    render(
      <UtenAksjonspunkt.Component
        beregningresultat={{
          perioder,
        }}
      />,
    );

    const zoomInn = screen.getByRole('button', { name: 'Zoom inn' });
    expect(zoomInn).toBeEnabled();

    await userEvent.click(zoomInn);

    expect(zoomInn).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Scroll til høyre' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Scroll til venstre' })).toBeEnabled();
  });

  it('skal se på tilkjent ytelse uten aksjonspunkt', async () => {
    render(<UtenAksjonspunkt.Component />);

    expect(await screen.findByText('Tilkjent ytelse')).toBeInTheDocument();

    const periodenavn = /fra 01\.01\.2018 til 10\.01\.2019/;
    await userEvent.click(screen.getByRole('button', { name: periodenavn }));

    const popover = within(screen.getByRole('dialog', { name: periodenavn }));
    expect(popover.getByText('01.01.2018 - 10.01.2019')).toBeInTheDocument();

    const detaljer = within(screen.getByRole('region', { name: 'Detaljer for valgt periode' }));
    expect(detaljer.getByText('01.01.2018 - 10.01.2019')).toBeInTheDocument();
    expect(detaljer.getByText(/^1\s*000$/)).toHaveTextContent(/1\s*000\s*kr/);
    expect(detaljer.getByText('Fellesperiode')).toBeInTheDocument();
    expect(detaljer.getByText('Nei')).toBeInTheDocument();
  });

  it('skal navigere mellom periodene uten å gå forbi første eller siste periode', async () => {
    render(<UtenAksjonspunkt.Component />);

    await userEvent.click(screen.getByRole('button', { name: /fra 01\.01\.2018/ }));

    const detaljer = within(screen.getByRole('region', { name: 'Detaljer for valgt periode' }));
    await userEvent.click(detaljer.getByRole('button', { name: 'Forrige' }));
    expect(detaljer.getByText('01.01.2018 - 10.01.2019')).toBeInTheDocument();

    await userEvent.click(detaljer.getByRole('button', { name: 'Neste' }));
    expect(detaljer.getByText('01.02.2019 - 10.06.2019')).toBeInTheDocument();

    await userEvent.click(detaljer.getByRole('button', { name: 'Neste' }));
    expect(detaljer.getByText('01.02.2019 - 10.06.2019')).toBeInTheDocument();

    await userEvent.click(detaljer.getByRole('button', { name: 'Forrige' }));
    expect(detaljer.getByText('01.01.2018 - 10.01.2019')).toBeInTheDocument();

    await userEvent.click(detaljer.getByRole('button', { name: 'Lukk periode' }));
    expect(screen.queryByRole('region', { name: 'Detaljer for valgt periode' })).not.toBeInTheDocument();
  });

  it('skal lese tidligere løst aksjonspunkt', async () => {
    render(<UtførtAksjonspunkt.Component />);

    expect(await screen.findByText('Tilkjent ytelse')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Saksbehandler har vurdert om ytelsen skal endres fra direkte utbetaling til refusjon til arbeidsgiver, ' +
          'og tilbakekreves fra bruker, eller om det er en sak mellom arbeidstaker og arbeidsgiver.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Dette er en begrunnelse saksbehandler tidligere har gjort.')).toBeInTheDocument();
  });

  it('skal vise advarsel og detaljer når en innvilget periode har 0 i dagsats', async () => {
    render(<MedPeriodeUtenDagsats.Component />);

    expect(await screen.findByText('Tilkjent ytelse')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Tilkjent ytelse inneholder en eller flere perioder med 0 kroner i dagsats. ' +
          'Dette kan føre til feil ved brevutsending. Kontroller beregningen før du fortsetter.',
      ),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /fra 11\.06\.2019/ }));

    const detaljer = within(screen.getByRole('region', { name: 'Detaljer for valgt periode' }));
    expect(detaljer.getByText('11.06.2019 - 01.07.2019')).toBeInTheDocument();
    expect(detaljer.getByText(/^0$/)).toHaveTextContent(/0\s*kr/);
    expect(detaljer.getByText('Foreldrepenger')).toBeInTheDocument();
    expect(detaljer.getByText('Nei')).toBeInTheDocument();
  });

  it('skal ikke vise advarsel eller periode når nullperioden har alle andeler avslått', async () => {
    render(<MedAvslåttPeriodeUtenDagsats.Component />);

    expect(await screen.findByText('Tilkjent ytelse')).toBeInTheDocument();
    expect(
      screen.queryByText(
        'Tilkjent ytelse inneholder en eller flere perioder med 0 kroner i dagsats. ' +
          'Dette kan føre til feil ved brevutsending. Kontroller beregningen før du fortsetter.',
      ),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /fra 11\.06\.2019/ })).not.toBeInTheDocument();
    expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(2);
  });

  it.each([{ andeler: undefined }, { andeler: [] }])(
    'skal ikke vise nullperioden uten andeler ($andeler)',
    ({ andeler }) => {
      render(
        <MedPeriodeUtenDagsats.Component
          beregningresultat={{
            perioder: MedPeriodeUtenDagsats.composed.args.beregningresultat.perioder?.map(periode => ({
              ...periode,
              andeler: periode.dagsats === 0 ? andeler : periode.andeler,
            })),
          }}
        />,
      );

      expect(screen.queryByRole('button', { name: /fra 11\.06\.2019/ })).not.toBeInTheDocument();
      expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(2);
    },
  );
});
