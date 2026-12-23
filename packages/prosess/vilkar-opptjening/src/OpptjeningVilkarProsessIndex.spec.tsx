import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './OpptjeningVilkarProsessIndex.stories';

const {
  ÅpentAksjonspunkt,
  HarIkkeAksjonspunkt,
  ÅpentAksjonspunktMedOppholdsperiode,
  ÅpentAksjonspunktMenUtenAktiviteter,
  ÅpentAksjonspunktMedKunUtenlandskArbeidsforhold,
  TidligereOppfyltMenKunUtenlandskArbeidsforhold,
} = stories;

describe('OpptjeningVilkarProsessIndex', () => {
  it('skal vise, bla mellom og lukke periodedetaljene', async () => {
    render(<HarIkkeAksjonspunkt.Component />);

    await userEvent.click(await screen.findByRole('button', { name: /01\.01\.2018.*04\.04\.2018/ }));

    const region = screen.getByRole('region', { name: 'Detaljer for valgt periode' });
    const detaljer = within(region);
    expect(detaljer.getByText('01.01.2018 - 04.04.2018')).toBeInTheDocument();
    expect(detaljer.getByText('Godkjent')).toBeInTheDocument();

    await userEvent.click(detaljer.getByRole('button', { name: 'Neste' }));
    expect(detaljer.getByText('05.04.2018 - 10.04.2018')).toBeInTheDocument();
    expect(detaljer.getByText('Avslått')).toBeInTheDocument();

    await userEvent.click(detaljer.getByRole('button', { name: 'Forrige' }));
    expect(detaljer.getByText('01.01.2018 - 04.04.2018')).toBeInTheDocument();

    await userEvent.click(detaljer.getByRole('button', { name: 'Lukk periode' }));
    expect(region).not.toBeInTheDocument();
  });

  it('skal vise en mellomliggende periode med informasjonsfarge, ikke godkjentfarge', async () => {
    render(<ÅpentAksjonspunktMedOppholdsperiode.Component />);

    await userEvent.click(await screen.findByRole('button', { name: /05\.04\.2018.*10\.04\.2018/ }));

    const region = screen.getByRole('region', { name: 'Detaljer for valgt periode' });
    expect(within(region).getByText('Mellomliggende periode')).toBeInTheDocument();
    expect(region.querySelector('svg[color]')).toHaveAttribute('color', 'var(--ax-text-info-decoration)');
  });

  it('skal løse aksjonspunkt', async () => {
    const lagre = vi.fn();

    render(<ÅpentAksjonspunkt.Component submitCallback={lagre} />);

    expect(await screen.findByText('Opptjening')).toBeInTheDocument();
    expect(screen.getByText('Opptjent rett til foreldrepenger')).toBeInTheDocument();

    expect(screen.getByText('2 måneder og 3 dager')).toBeInTheDocument();
    expect(screen.getByText('01.01.2018 - 01.10.2018')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Søker har oppfylt krav om 6 mnd opptjening, vilkåret er oppfylt.'));

    const vurderingInput = screen.getByLabelText('Vurdering');
    await userEvent.type(vurderingInput, 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en vurdering',
      erVilkårOk: true,
      kode: '5089',
    });
  });

  it('skal validere at en ikke kan oppfylle vilkår når det ikke finnes aktiviteter', async () => {
    const lagre = vi.fn();

    render(<ÅpentAksjonspunktMenUtenAktiviteter.Component submitCallback={lagre} />);

    expect(await screen.findByText('Opptjening')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Søker har oppfylt krav om 6 mnd opptjening, vilkåret er oppfylt.'));

    const vurderingInput = screen.getByLabelText('Vurdering');
    await userEvent.type(vurderingInput, 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(
      await screen.findByText(
        'Du kan ikke velge at opptjeningsvilkåret er oppfylt, fordi det ikke finnes noen aktiviteter ' +
          'å beregne inntekten fra utenom utenlandske arbeidsforhold. ' +
          'Kontakt bruker for å avklare om bruker har noen opptjening.',
      ),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText(/Søker har ikke oppfylt krav om 6 mnd opptjening/));

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en vurdering',
      erVilkårOk: false,
      kode: '5089',
      avslagskode: undefined,
    });
  });

  it('skal ikke kunne velge oppfylt når opptjeningen kun har utenlandske arbeidsforhold', async () => {
    render(<ÅpentAksjonspunktMedKunUtenlandskArbeidsforhold.Component />);

    expect(await screen.findByText('01.01.2018 - 01.10.2018')).toBeInTheDocument();
    expect(
      screen.getByRole('radio', { name: 'Søker har oppfylt krav om 6 mnd opptjening, vilkåret er oppfylt.' }),
    ).toBeDisabled();
    expect(screen.getByText(/fordi det ikke finnes noen aktiviteter/)).toBeInTheDocument();
  });

  it('skal ikke sende inn oppfylt når verdien er forhåndsutfylt og opptjeningen kun har utenlandske arbeidsforhold', async () => {
    const lagre = vi.fn();

    render(<TidligereOppfyltMenKunUtenlandskArbeidsforhold.Component submitCallback={lagre} />);

    expect(await screen.findByText('01.01.2018 - 01.10.2018')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Vurdering'), ' endret');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(await screen.findByText('Vilkåret kan ikke vurderes som oppfylt')).toBeInTheDocument();
    expect(lagre).not.toHaveBeenCalled();
  });

  it('skal ikke ha aksjonspunkt men vise aktiviteter i opptjeningsperioden', async () => {
    render(<HarIkkeAksjonspunkt.Component />);

    expect(await screen.findByText('2 måneder og 3 dager')).toBeInTheDocument();
    expect(screen.getByText('01.01.2018 - 01.10.2018')).toBeInTheDocument();

    expect(screen.queryByText('Opptjent rett til foreldrepenger')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Søker har oppfylt krav om 6 mnd opptjening, vilkåret er oppfylt.'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Vurdering')).not.toBeInTheDocument();
    expect(screen.queryByText('Bekreft og fortsett')).not.toBeInTheDocument();
  });
});
