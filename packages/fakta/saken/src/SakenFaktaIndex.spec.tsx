import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './SakenFaktaIndex.stories';

const {
  StartdatoForForeldrepengerOgDekningsgrad,
  ApentAksjonspunktForInnhentingAvDokumentasjon,
  DekningsgradMedReadOnly,
  DekningsgradOgStartdatoErEndret,
  StartdatoForForeldrepengerOgDekningsgradMedAnnenPart,
  HarFåttDekningsgradAksjonspunkt,
} = stories;

describe('SakenFaktaIndex', () => {
  it('skal få aksjonspunkt om innehenting av dokumentasjon, svar at vil bli innhentet og bekreft', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<ApentAksjonspunktForInnhentingAvDokumentasjon.Component submitCallback={lagre} />);

    expect(
      await screen.findByText(
        'Se søknad for informasjon om oppgitt rettighet fra EØS. Innhent dokumentasjon fra utenlandsk trygdemyndighet ved behov',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Innhentelse av dokumentasjon')).toBeInTheDocument();

    await userEvent.click(screen.getAllByText('Dokumentasjon vil bli innhentet')[0]!);

    const begrunnelseInput = screen.getByLabelText('Begrunnelse');
    await userEvent.type(begrunnelseInput, 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en begrunnelse',
      dokStatus: 'DOKUMENTASJON_VIL_BLI_INNHENTET',
      kode: '5068',
    });
  });

  it('skal få feilmelding når en ikke har fylt ut alle feltene under Opptjening utland', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<ApentAksjonspunktForInnhentingAvDokumentasjon.Component submitCallback={lagre} />);

    expect(
      await screen.findByText(
        'Se søknad for informasjon om oppgitt rettighet fra EØS. Innhent dokumentasjon fra utenlandsk trygdemyndighet ved behov',
      ),
    ).toBeInTheDocument();

    const begrunnelseInput = screen.getByLabelText('Begrunnelse');
    await userEvent.type(begrunnelseInput, 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(screen.getAllByText('Feltet må fylles ut')[0]!).toBeInTheDocument());

    expect(lagre).toHaveBeenCalledTimes(0);
  });

  it('skal lagre ny startdato for foreldrepenger', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<StartdatoForForeldrepengerOgDekningsgrad.Component submitCallback={lagre} />);

    expect(await screen.findByText('Startdato for foreldrepengeperioden')).toBeInTheDocument();
    expect(screen.getByText('Tirsdag 1. januar 2019')).toBeInTheDocument();

    expect(screen.queryByText('Startdato som skal benyttes (fra søknad eller fødsel)')).not.toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Endre startdato for foreldrepenger'));

    const startdato = screen.getByText('Startdato som skal benyttes (fra søknad eller fødsel)');
    await userEvent.type(startdato, '{backspace}{backspace}20');
    fireEvent.blur(startdato);

    const vurdering = screen.getByText('Begrunnelse');
    await userEvent.type(vurdering, 'Dette er en vurdering');

    expect(await screen.findByText('Overstyr')).toBeEnabled();

    await userEvent.click(screen.getByText('Overstyr'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en vurdering',
      kode: '6045',
      opprinneligDato: '2019-01-01',
      startdatoFraSøknad: '2020-01-01',
    });
  });

  it('skal endre dekningsgrad', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<StartdatoForForeldrepengerOgDekningsgrad.Component submitCallback={lagre} />);

    expect(await screen.findByText('Dekningsgrad')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Endre dekningsgrad'));

    await userEvent.click(screen.getByText('80'));

    const vurdering = screen.getByText('Begrunnelse');
    await userEvent.type(vurdering, 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Overstyr'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en begrunnelse',
      dekningsgrad: 80,
      kode: '6016',
    });
  });

  it('skal vise begge parter for dekningsgrad', async () => {
    render(<StartdatoForForeldrepengerOgDekningsgradMedAnnenPart.Component />);

    expect(await screen.findByText('Dekningsgrad')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Endre dekningsgrad'));

    expect(screen.getByText('Hvilken dekningsgrad skal gjelde for begge?')).toBeInTheDocument();
  });

  it('skal skjule lagreknappen hvis dekningsgrad blir read-only under redigering', async () => {
    const { rerender } = render(<DekningsgradMedReadOnly.Component />);
    expect(await screen.findByText('Dekningsgrad')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Endre dekningsgrad'));
    expect(screen.getByText('Overstyr')).toBeInTheDocument();

    rerender(<DekningsgradMedReadOnly.Component isReadOnly />);

    expect(screen.queryByText('Overstyr')).not.toBeInTheDocument();
  });

  it('skal vise at dekningsgrad er endret', async () => {
    render(<DekningsgradOgStartdatoErEndret.Component />);
    expect(await screen.findByText('Startdato for foreldrepengeperioden')).toBeInTheDocument();
    expect(screen.getByText('Tirsdag 1. januar 2019')).toBeInTheDocument();
    expect(screen.getByText('Startdato er endret fordi...')).toBeInTheDocument();

    expect(screen.getByText('Dekningsgrad')).toBeInTheDocument();
    expect(screen.getByText('80% foreldrepenger')).toBeInTheDocument();
    expect(screen.getByText('Dekningsgraden er endret til 80 fordi...')).toBeInTheDocument();
    expect(screen.getAllByTitle('Saksbehandler har endret feltets verdi')).toHaveLength(2);
  });

  it('skal løse dekningsgrad AP', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<HarFåttDekningsgradAksjonspunkt.Component submitCallback={lagre} />);

    expect(
      await screen.findByText('Mor og far har søkt med ulik dekningsgrad. Kontroller hvilken som stemmer.'),
    ).toBeInTheDocument();

    expect(screen.getByText('Helga Utvikler')).toBeInTheDocument();
    expect(screen.getByText('Søknad sendt 02. januar 2019')).toBeInTheDocument();
    expect(screen.getByText('Har valgt 100% foreldrepenger')).toBeInTheDocument();

    expect(screen.getByText('Espen Utvikler')).toBeInTheDocument();
    expect(screen.getByText('Søknad sendt 01. januar 2019')).toBeInTheDocument();
    expect(screen.getByText('Har valgt 80% foreldrepenger')).toBeInTheDocument();

    await userEvent.click(screen.getByText('80'));

    const vurdering = screen.getByText('Begrunnelse');
    await userEvent.type(vurdering, 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      begrunnelse: 'Dette er en begrunnelse',
      dekningsgrad: 80,
      kode: '5002',
    });
  });
});
