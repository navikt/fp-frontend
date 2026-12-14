import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './UttakFaktaEøsIndex.stories';

const {
  ÅpentAksjonspunktMedPerioder,
  ÅpentAksjonspunktMedPerioderSomDelerSammeFom,
  AksjonspunktOpprettetUtenTidligereVurderingSkalIkkeHaDefaultValg,
  OverstyringSkalVæreMuligHvisDetForeliggerEnTidligereVurderingMedRegistrertePerioder,
  OverstyringSkalIkkeVæreTilgjengligHvisDetForeliggerAksjonspunktSomKanLøsesEllerEndres,
} = stories;

describe('UttakFaktaEøsIndex', () => {
  it('skal få aksjonspunkt uten eksisterende perioder og kan bekrefte AP uten å legge til noen perioder', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<AksjonspunktOpprettetUtenTidligereVurderingSkalIkkeHaDefaultValg.Component submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();
    expect(screen.getByText('Perioder')).toBeInTheDocument();
    expect(screen.getByText('Ingen perioder lagt til.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: '5103',
      begrunnelse: 'Dette er en begrunnelse',
      perioder: [],
    });
  });

  it('aksjonspunkt skal initielt ikke ha perioder registrert og saksbehandler kan bekrefte AP uten å legge til noen perioder', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<AksjonspunktOpprettetUtenTidligereVurderingSkalIkkeHaDefaultValg.Component submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();
    expect(screen.getByText('Perioder')).toBeInTheDocument();
    expect(screen.getByText('Ingen perioder lagt til.')).toBeInTheDocument();

    expect(await screen.findByText('Legg til periode')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Legg til periode'));
    await userEvent.type(screen.getByRole('textbox', { name: 'Fra og med' }), '31.01.2022');
    await userEvent.type(screen.getByRole('textbox', { name: 'Til og med' }), '15.02.2022');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Stønadskonto' }), 'FELLESPERIODE');

    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk uker' }));
    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk dager' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk uker' }), '8');
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk dager' }), '0');
    await userEvent.click(screen.getByText('Legg til'));

    expect(screen.queryByText('Ingen perioder lagt til.')).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: '5103',
      begrunnelse: 'Dette er en begrunnelse',
      perioder: [
        {
          fom: '2022-01-31',
          tom: '2022-02-15',
          trekkonto: 'FELLESPERIODE',
          trekkdager: 40,
        },
      ],
    });
  });

  it('skal vise eksisterende perioder og kunne slette periode', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    render(<ÅpentAksjonspunktMedPerioder.Component submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();
    expect(screen.queryByText('Ingen perioder lagt til.')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('01.01.2021 - 31.01.2021'));
    await userEvent.click(screen.getByRole('button', { name: 'Slett periode' }));
    expect(screen.getByText('Vil du slette denne perioden?')).toBeInTheDocument();
    await userEvent.click(screen.getByText('OK'));

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: '5103',
      begrunnelse: 'Dette er en begrunnelse',
      perioder: [
        {
          fom: '2023-01-01',
          tom: '2023-01-31',
          trekkonto: 'MØDREKVOTE',
          trekkdager: 10,
        },
        {
          fom: '2023-02-01',
          tom: '2023-02-15',
          trekkonto: 'MØDREKVOTE',
          trekkdager: 10,
        },
      ],
    });
  });

  it('skal bare slette valgt periode når flere perioder har samme fom', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<ÅpentAksjonspunktMedPerioderSomDelerSammeFom.Component submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();

    await userEvent.click(screen.getByText('01.01.2023 - 31.01.2023'));
    await userEvent.click(screen.getByRole('button', { name: 'Slett periode' }));
    await userEvent.click(screen.getByText('OK'));

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: '5103',
      begrunnelse: 'Dette er en begrunnelse',
      perioder: [
        {
          fom: '2023-01-01',
          tom: '2023-02-15',
          trekkonto: 'FELLESPERIODE',
          trekkdager: 15,
        },
      ],
    });
  });

  it('skal ikke endre rekkefølgen i input-arrayet når periodene sorteres for visning', async () => {
    const perioder = ÅpentAksjonspunktMedPerioder.composed.args.annenForelderUttakEøs.map(periode => ({
      ...periode,
    }));
    const originalRekkefølge = perioder.map(({ fom, tom }) => `${fom}-${tom}`);

    render(<ÅpentAksjonspunktMedPerioder.Component annenForelderUttakEøs={perioder} />);

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();
    expect(perioder.map(({ fom, tom }) => `${fom}-${tom}`)).toEqual(originalRekkefølge);
  });

  it('skal få feilmelding hvis en legger til overlappende perioder, rydder opp i overlapper og sender inn', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<AksjonspunktOpprettetUtenTidligereVurderingSkalIkkeHaDefaultValg.Component submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();
    expect(screen.getByText('Perioder')).toBeInTheDocument();
    expect(screen.getByText('Ingen perioder lagt til.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    expect(await screen.findByText('Legg til periode')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Legg til periode'));

    expect(screen.getByText('Ny periode')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('textbox', { name: 'Fra og med' }), '31.01.2022');
    await userEvent.type(screen.getByRole('textbox', { name: 'Til og med' }), '15.02.2022');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Stønadskonto' }), 'FELLESPERIODE');
    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk uker' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk uker' }), '8');
    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk dager' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk dager' }), '3');
    await userEvent.click(screen.getByText('Legg til'));

    expect(await screen.findByText('Legg til periode')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Legg til periode'));
    await userEvent.type(screen.getByRole('textbox', { name: 'Fra og med' }), '12.02.2022');
    await userEvent.type(screen.getByRole('textbox', { name: 'Til og med' }), '25.02.2022');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Stønadskonto' }), 'MØDREKVOTE');
    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk uker' }));
    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk dager' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk uker' }), '1');
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk dager' }), '2.4');
    await userEvent.click(screen.getByText('Legg til'));

    expect(screen.queryByText('Ingen perioder lagt til.')).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');
    expect(screen.getByText('Bekreft og fortsett').closest('button')).toBeDisabled();

    expect(screen.getByText('Du må rette disse feilene før du kan fortsette:')).toBeInTheDocument();
    expect(screen.getByText('Det finnes overlappende perioder')).toBeInTheDocument();

    expect(lagre).not.toHaveBeenCalled();

    // Oppdatere perioden slik at det ikke blir overlapp og sender deretter inn
    await userEvent.click(screen.getByText('12.02.2022 - 25.02.2022'));
    await userEvent.clear(screen.getByRole('textbox', { name: 'Fra og med' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Fra og med' }), '16.02.2022');
    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk uker' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk uker' }), '1');
    await userEvent.clear(screen.getByRole('textbox', { name: 'Trekk dager' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Trekk dager' }), '2.4');
    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(screen.queryByText('Du må rette disse feilene før du kan fortsette:')).not.toBeInTheDocument();
    expect(screen.queryByText('Det finnes overlappende perioder')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: '5103',
      begrunnelse: 'Dette er en begrunnelse',
      perioder: [
        {
          fom: '2022-01-31',
          tom: '2022-02-15',
          trekkdager: 43,
          trekkonto: 'FELLESPERIODE',
        },
        {
          fom: '2022-02-16',
          tom: '2022-02-25',
          trekkdager: 7.4,
          trekkonto: 'MØDREKVOTE',
        },
      ],
    });
  });

  it('skal kunne overstyre og vil da sende inn med annen aksjonspunktkode enn ordinært aksjonspunkt', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(
      <OverstyringSkalVæreMuligHvisDetForeliggerEnTidligereVurderingMedRegistrertePerioder.Component
        submitCallback={lagre}
      />,
    );

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rediger uttak for annen forelder i EØS' })).toBeInTheDocument();
    expect(screen.queryByTitle('Bekreft og fortsett')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Rediger uttak for annen forelder i EØS' }));

    expect(screen.getByText('Bekreft og fortsett').closest('button')).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: '6103',
      begrunnelse: 'Dette er en begrunnelse',
      perioder: [
        {
          fom: '2023-02-01',
          tom: '2023-02-15',
          trekkdager: 10,
          trekkonto: 'MØDREKVOTE',
        },
      ],
    });
  });

  it('overstyring knapp skal ikke være tilgjenglig hvis det foreligger et aktivt aksjonspunkt', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    render(
      <OverstyringSkalIkkeVæreTilgjengligHvisDetForeliggerAksjonspunktSomKanLøsesEllerEndres.Component
        submitCallback={lagre}
      />,
    );

    expect(await screen.findByText('Fakta om uttak til annen forelder i EØS')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Rediger uttak for annen forelder i EØS' })).not.toBeInTheDocument();
  });
});
