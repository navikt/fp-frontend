import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect } from 'vitest';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import type { SvpTilretteleggingDatoDto } from '@navikt/fp-types';
import type { BekreftSvangerskapspengerAp } from '@navikt/fp-types-avklar-aksjonspunkter';

import { finnProsentSvangerskapspenger } from './components/arbeidsforhold/tilretteleggingOgOpphold/tilrettelegging/TilretteleggingForm';
import * as stories from './TilretteleggingFaktaIndex.stories';

const {
  TilretteleggingMedVelferdspermisjon,
  HarOpphold,
  HarFerieOpphold,
  SokerVarIkkeAnsattDaBehovetForTilretteleggingOppstod,
  TilretteleggingMed100ProsentVelferdspermisjon,
  KanSplittes,
  TilretteleggingMedOverstyrtUtbetalingsgrad,
  UtenAksjonspunkt,
} = stories;

const lagNyDato = (nyDato: string) => {
  const backspace = Array.from({ length: 10 }).reduce<string>(prev => `${prev}{backspace}`, '');
  return backspace + nyDato;
};

describe('TilretteleggingFaktaIndex', () => {
  it('skal bruke en eksplisitt overstyrt utbetalingsgrad på 0', () => {
    const tilretteleggingDato: SvpTilretteleggingDatoDto = {
      fom: '2020-03-17',
      kilde: 'SØKNAD',
      mottattDato: '2020-02-20',
      overstyrtUtbetalingsgrad: 0,
      stillingsprosent: 50,
      type: 'DELVIS_TILRETTELEGGING',
    };

    expect(finnProsentSvangerskapspenger(tilretteleggingDato, 100, 50)).toBe(0);
  });

  it('skal ikke kunne redigere eller bekrefte når behandlingen mangler aksjonspunkt', async () => {
    render(<UtenAksjonspunkt.Component />);

    expect(await screen.findByText('Arbeidsgiveren AS')).toBeInTheDocument();
    expect(screen.queryByText('Bekreft og fortsett')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /Begrunn endringene/ })).not.toBeInTheDocument();
  });

  it('skal vurdere velferdspermisjon og så bekrefte aksjonspunkt', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<TilretteleggingMedVelferdspermisjon.Component submitCallback={lagre} />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    expect(screen.getByText('Arbeidsgiveren AS')).toBeInTheDocument();
    expect(screen.getByText('100% stilling')).toBeInTheDocument();
    expect(screen.getByText('Skal ha svangerskapspenger')).toBeInTheDocument();
    expect(screen.getByText('Skal ha svangerskapspenger for arbeidsforholdet')).toBeInTheDocument();
    expect(screen.getByText('Dato for tilrettelegging fra lege eller jordmor')).toBeInTheDocument();

    expect(screen.getByText('Registrerte velferdspermisjoner fra Aa-registeret')).toBeInTheDocument();
    expect(screen.getByText('17.02.2020 - 12.07.2020')).toBeInTheDocument();
    expect(screen.getByText('50% Velferdspermisjon')).toBeInTheDocument();

    expect(screen.getByText('Perioder')).toBeInTheDocument();
    expect(screen.getByText('17.03.2020 - 14.08.2020')).toBeInTheDocument();
    expect(screen.getByText('15.08.2020 - 15.10.2020')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(await screen.findByText('Ikke alle velferdspermisjoner er vurdert')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: AksjonspunktKode.VURDER_SVP_TILRETTELEGGING,
      begrunnelse: 'Dette er en begrunnelse',
      fødselsdato: undefined,
      termindato: '2020-11-06',
      bekreftetSvpArbeidsforholdList: [
        {
          arbeidsgiverReferanse: '999999999',
          avklarteOppholdPerioder: [],
          eksternArbeidsforholdReferanse: '23422323',
          internArbeidsforholdReferanse: undefined,
          kanTilrettelegges: true,
          skalBrukes: true,
          tilretteleggingBehovFom: '2020-03-17',
          stillingsprosentStartTilrettelegging: 100,
          tilretteleggingDatoer: [
            {
              fom: '2020-03-17',
              kilde: 'SØKNAD',
              mottattDato: '2020-02-20',
              overstyrtUtbetalingsgrad: 0,
              stillingsprosent: 50,
              type: 'DELVIS_TILRETTELEGGING',
            },
            {
              fom: '2020-08-15',
              kilde: 'SØKNAD',
              mottattDato: '2020-02-20',
              type: 'HEL_TILRETTELEGGING',
            },
          ],
          tilretteleggingId: 1_116_961,
          uttakArbeidType: 'FRILANS',
          velferdspermisjoner: [
            {
              erGyldig: true,
              permisjonFom: '2020-02-17',
              permisjonTom: '2020-07-12',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
            {
              permisjonFom: '2019-08-06',
              permisjonTom: '2019-08-06',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
            {
              permisjonFom: '2019-10-03',
              permisjonTom: '2019-10-03',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
          ],
        },
      ],
    } satisfies BekreftSvangerskapspengerAp);
  });

  it('skal validere at en må velge minst ett arbeidsforhold og at alle velferdspermisjoner er vurdert', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Skal ha svangerskapspenger for arbeidsforholdet'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(await screen.findByText('Ikke alle velferdspermisjoner er vurdert')).toBeInTheDocument();
    expect(screen.getByText('Minst ett arbeidsforhold må brukes')).toBeInTheDocument();
  });

  it('skal validere at en må ferdigstille tilretteleggingsperiode som er lagt til', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Periode med svangerskapspenger' }));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(await screen.findByText('Det er minst en periode som er lagt til men ikke ferdigstilt')).toBeInTheDocument();
  });

  it('skal validere at en må ferdigstille oppholdsperiode som er lagt til', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Opphold' }));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(await screen.findByText('Det er minst en periode som er lagt til men ikke ferdigstilt')).toBeInTheDocument();
  });

  it('skal validere at dato for tilrettelegging fra lege eller jordmor må være før termindato', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    const dato = screen.getByText('Dato for tilrettelegging fra lege eller jordmor');
    await userEvent.type(dato, '{backspace}1');
    fireEvent.blur(dato);

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(await screen.findByText('Tilrettelegging fra og med må være tidligere enn 15.10.2020')).toBeInTheDocument();
  });

  it('skal validere at dato for tilrettelegging må være minst tre uker før termindato', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByText('17.03.2020 - 14.08.2020'));

    const dato = screen.getAllByText('Fra og med')[0]!;
    await userEvent.type(dato, '{backspace}1');
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Dato kan ikke være senere enn tre uker før termindato')).toBeInTheDocument();
  });

  it('skal validere at dato for tilrettelegging må være lik eller etter dato for tilrettelegging fra lege eller jordmor', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByText('17.03.2020 - 14.08.2020'));

    const dato = screen.getAllByText('Fra og med')[0]!;
    await userEvent.type(dato, lagNyDato('16.03.2020'));
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(
      await screen.findByText('Dato kan ikke være før dato for tilrettelegging fra lege eller jordmor'),
    ).toBeInTheDocument();
  });

  it('skal validere alle tilrettelegginger har unike fra og med datoer', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByText('17.03.2020 - 14.08.2020'));

    const dato = screen.getAllByText('Fra og med')[0]!;
    await userEvent.type(dato, lagNyDato('15.08.2020'));
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Flere perioder med samme Fra og med')).toBeInTheDocument();
  });

  it('skal legge til ny tilretteleggingsperiode', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByRole('button', { name: 'Periode med svangerskapspenger' }));

    expect(await screen.findAllByText('Ikke satt')).toHaveLength(2);
    expect(screen.getByText('Saksbehandler')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Legg til ny periode' })).toBeInTheDocument();
    expect(screen.getAllByText('Avbryt')).toHaveLength(3);

    await userEvent.click(screen.getAllByText('Arbeidstakeren kan fortsette med redusert arbeidstid')[2]!);

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findAllByText('Feltet må fylles ut')).toHaveLength(2);

    const dato = screen.getAllByText('Fra og med')[2]!;
    await userEvent.type(dato, lagNyDato('15.09.2020'));
    fireEvent.blur(dato);

    await userEvent.type(screen.getByLabelText('Arbeidsprosent'), '40');

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findByText('15.08.2020 - 14.09.2020')).toBeInTheDocument();
    expect(screen.getByText('15.09.2020 - 15.10.2020')).toBeInTheDocument();
  });

  it('skal regne ut prosent svangerskapspenger når arbeidsprosent endres', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByRole('button', { name: 'Periode med svangerskapspenger' }));
    await userEvent.click(screen.getAllByText('Arbeidstakeren kan fortsette med redusert arbeidstid')[2]!);

    await userEvent.type(screen.getByLabelText('Arbeidsprosent'), '25,5');

    expect(screen.getByRole('textbox', { name: 'Prosent svangerskapspenger' })).toHaveValue('49,00');
  });

  it('skal slette tilretteleggingsperiode og da endre sluttdato for den perioden som er igjen', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getAllByTitle('Slett periode')[1]!);

    expect(await screen.findByText('17.03.2020 - 15.10.2020')).toBeInTheDocument();
  });

  it('skal legge til ny oppholdsperiode', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<TilretteleggingMedVelferdspermisjon.Component submitCallback={lagre} />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByRole('button', { name: 'Opphold' }));

    expect(await screen.findAllByText('Ikke satt')).toHaveLength(2);
    expect(screen.getByText('Saksbehandler')).toBeInTheDocument();
    expect(screen.getByText('Legg til ny periode')).toBeInTheDocument();
    expect(screen.getAllByText('Avbryt')).toHaveLength(3);

    await userEvent.click(screen.getByText('Ferie'));

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findAllByText('Feltet må fylles ut')).toHaveLength(2);

    const fomDato = screen.getAllByText('Fra og med')[2]!;
    await userEvent.type(fomDato, lagNyDato('14.07.2020'));
    fireEvent.blur(fomDato);

    const tomDato = screen.getByText('Til og med');
    await userEvent.type(tomDato, lagNyDato('25.07.2020'));
    fireEvent.blur(tomDato);

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findByText('14.07.2020 - 25.07.2020')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));

    await userEvent.click(screen.getAllByText('Oppdater')[0]!);

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: AksjonspunktKode.VURDER_SVP_TILRETTELEGGING,
      begrunnelse: 'Dette er en begrunnelse',
      fødselsdato: undefined,
      termindato: '2020-11-06',
      bekreftetSvpArbeidsforholdList: [
        {
          arbeidsgiverReferanse: '999999999',
          avklarteOppholdPerioder: [
            {
              fom: '2020-07-14',
              oppholdÅrsak: 'FERIE',
              tom: '2020-07-25',
              oppholdKilde: 'REGISTRERT_AV_SAKSBEHANDLER',
            },
          ],
          stillingsprosentStartTilrettelegging: 100,
          eksternArbeidsforholdReferanse: '23422323',
          internArbeidsforholdReferanse: undefined,
          kanTilrettelegges: true,
          skalBrukes: true,
          tilretteleggingBehovFom: '2020-03-17',
          tilretteleggingDatoer: [
            {
              fom: '2020-03-17',
              overstyrtUtbetalingsgrad: 0,
              kilde: 'SØKNAD',
              mottattDato: '2020-02-20',
              stillingsprosent: 50,
              type: 'DELVIS_TILRETTELEGGING',
            },
            {
              fom: '2020-08-15',
              kilde: 'SØKNAD',
              mottattDato: '2020-02-20',
              type: 'HEL_TILRETTELEGGING',
            },
          ],
          tilretteleggingId: 1_116_961,
          uttakArbeidType: 'FRILANS',
          velferdspermisjoner: [
            {
              erGyldig: true,
              permisjonFom: '2020-02-17',
              permisjonTom: '2020-07-12',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
            {
              permisjonFom: '2019-08-06',
              permisjonTom: '2019-08-06',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
            {
              permisjonFom: '2019-10-03',
              permisjonTom: '2019-10-03',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
          ],
        },
      ],
    } satisfies BekreftSvangerskapspengerAp);
  });

  it('skal slette oppholdsperiode', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getAllByTitle('Slett periode')[1]!);

    await waitFor(() => expect(screen.queryByText('15.09.2020 - 20.09.2020')).not.toBeInTheDocument());
  });

  it('skal validere at opphold ikke har overlappende fom-dato med andre perioder', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByText('15.09.2020 - 20.09.2020'));

    const dato = screen.getAllByText('Fra og med')[1]!;
    await userEvent.type(dato, lagNyDato('17.03.2020'));
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Flere perioder med samme Fra og med')).toBeInTheDocument();

    await userEvent.type(dato, lagNyDato('25.09.2020'));
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Flere perioder med samme Fra og med')).toBeInTheDocument();
  });

  it('skal validere at dato for opphold må være minst tre uker før termindato', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByText('15.09.2020 - 20.09.2020'));

    const dato = screen.getAllByText('Fra og med')[1]!;
    await userEvent.type(dato, '{backspace}1');
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Dato kan ikke være senere enn tre uker før termindato')).toBeInTheDocument();
  });

  it('skal validere at dato for opphold må være lik eller etter dato for første tilrettelegging', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByText('15.09.2020 - 20.09.2020'));

    const dato = screen.getAllByText('Fra og med')[1]!;
    await userEvent.type(dato, lagNyDato('16.03.2020'));
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Dato kan ikke være før første tilrettelegging')).toBeInTheDocument();
  });

  it('skal validere at opphold ikke overlapper med annet opphold', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByText('15.09.2020 - 20.09.2020'));

    const tomDato = screen.getAllByText('Til og med')[0]!;
    await userEvent.type(tomDato, lagNyDato('26.09.2020'));
    fireEvent.blur(tomDato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Perioder kan ikke overlappe i tid')).toBeInTheDocument();
  });

  it('skal validere at ettdagsopphold ikke overlapper med annet opphold', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Opphold' }));
    // "Ferie" finnes fleire stader (som tabelltekst for eksisterande periodar) - vel radioknappen.
    await userEvent.click(screen.getByRole('radio', { name: 'Ferie' }));

    const fomDato = screen.getByRole('textbox', { name: 'Fra og med' });
    await userEvent.type(fomDato, lagNyDato('20.09.2020'));
    fireEvent.blur(fomDato);

    const tomDato = screen.getByRole('textbox', { name: 'Til og med' });
    await userEvent.type(tomDato, lagNyDato('20.09.2020'));
    fireEvent.blur(tomDato);

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findByText('Perioder kan ikke overlappe i tid')).toBeInTheDocument();
  });

  it('skal validere at tom-datoen til opphold er etter fom-datoen', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByText('15.09.2020 - 20.09.2020'));

    const dato = screen.getAllByText('Fra og med')[1]!;
    await userEvent.type(dato, lagNyDato('21.09.2020'));
    fireEvent.blur(dato);

    await userEvent.click(screen.getAllByText('Oppdater')[1]!);

    expect(await screen.findByText('Dato kan ikke være før fra og med')).toBeInTheDocument();
  });

  it('skal ikke kunne endre eller slette opphold som kommer fra søknaden', async () => {
    render(<HarOpphold.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();
    // Kun for manuelt lagt til opphold kan en velge "sykepenger...". Derfor kun ett innslag i DOM
    expect(screen.getAllByText('Sykepenger 100% i perioden med svangerskapspenger')).toHaveLength(3);

    const sletteKnapper = screen.getAllByRole<HTMLButtonElement>('button', { name: 'Slett periode' });
    // Kun for tilretteleggingene og manuelt lagt til opphold kan en slette.
    expect(sletteKnapper.filter(btn => !btn.disabled)).toHaveLength(4);
  });

  it('skal vise advarsel når søker ikke var ansatt da behovet for tilrettelegging oppstod', async () => {
    render(<SokerVarIkkeAnsattDaBehovetForTilretteleggingOppstod.Component />);

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    expect(screen.getAllByText('Svangerskapspenger kan ikke beregnes')).toHaveLength(1);
    expect(
      screen.getAllByText(
        'Søker var ikke ansatt da behovet for tilrettelegging oppsto. Vurder om du skal kontakte arbeidsgiver ' +
          'eller søker for avklaring. Hvis du innvilger behandlingen nå, vil bruker få 0 kroner utbetalt.',
      ),
    ).toHaveLength(1);

    await userEvent.click(screen.getAllByLabelText('Skal ha svangerskapspenger for arbeidsforholdet')[0]!);

    expect(await screen.findByText('Skal ikke ha svangerskapspenger')).toBeInTheDocument();
  });

  it('skal tillate at et ferieopphold starter på samme fom som en tilrettelegging (skjæringstidspunktet)', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<TilretteleggingMedVelferdspermisjon.Component submitCallback={lagre} />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByText('Opphold'));

    await userEvent.click(screen.getByText('Ferie'));

    const fomDato = screen.getAllByText('Fra og med')[2]!;
    await userEvent.type(fomDato, lagNyDato('17.03.2020'));
    fireEvent.blur(fomDato);

    const tomDato = screen.getByText('Til og med');
    await userEvent.type(tomDato, lagNyDato('25.03.2020'));
    fireEvent.blur(tomDato);

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findByText('17.03.2020 - 25.03.2020')).toBeInTheDocument();
    expect(screen.queryByText('Flere perioder med samme Fra og med')).not.toBeInTheDocument();
    // Regresjonsvern: tilretteleggingsraden skal fortsatt få tom-dato fra neste tilrettelegging, ikke fra ferieoppholdet
    expect(screen.getByText('17.03.2020 - 14.08.2020')).toBeInTheDocument();
  });

  it('skal fortsatt blokkere sykepengeopphold på en tilretteleggings fom, men fjerne feilen når en bytter til ferie', async () => {
    render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByText('Opphold'));

    await userEvent.click(screen.getByText('Sykepenger 100% i perioden med svangerskapspenger'));

    const fomDato = screen.getAllByText('Fra og med')[2]!;
    await userEvent.type(fomDato, lagNyDato('17.03.2020'));
    fireEvent.blur(fomDato);

    const tomDato = screen.getByText('Til og med');
    await userEvent.type(tomDato, lagNyDato('25.03.2020'));
    fireEvent.blur(tomDato);

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findByText('Flere perioder med samme Fra og med')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ferie'));

    await waitFor(() => expect(screen.queryByText('Flere perioder med samme Fra og med')).not.toBeInTheDocument());

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findByText('17.03.2020 - 25.03.2020')).toBeInTheDocument();
  });

  it('skal tillate å legge til en tilrettelegging på samme fom som et eksisterende ferieopphold', async () => {
    render(<HarFerieOpphold.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByText('Periode med svangerskapspenger'));

    await userEvent.click(screen.getAllByText('Arbeidstakeren kan fortsette med redusert arbeidstid')[2]!);

    await userEvent.click(screen.getByText('Legg til ny periode'));

    const dato = screen.getAllByText('Fra og med').at(-1)!;
    await userEvent.type(dato, lagNyDato('14.07.2020'));
    fireEvent.blur(dato);

    await userEvent.type(screen.getByLabelText('Arbeidsprosent'), '40');

    await userEvent.click(screen.getByText('Legg til ny periode'));

    expect(await screen.findByText('14.07.2020 - 14.08.2020')).toBeInTheDocument();
    expect(screen.queryByText('Flere perioder med samme Fra og med')).not.toBeInTheDocument();
  });

  it('skal vise infoboks når en velger at en 100% permisjon er gyldig og feilmelding om en bekrefter ved å velge arbeidsforhold på ny', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<TilretteleggingMed100ProsentVelferdspermisjon.Component submitCallback={lagre} />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));

    expect(
      await screen.findByText(
        'Permisjonen på 100% er satt som gyldig, og dette fører til at søker ikke får svangerskapspenger for arbeidsforholdet.',
      ),
    ).toBeInTheDocument();

    await userEvent.click(screen.getAllByText('Oppdater')[0]!);

    await userEvent.click(screen.getAllByText('Skal ha svangerskapspenger for arbeidsforholdet')[0]!);

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    expect(
      await screen.findByText('Arbeidsforhold med gyldig permisjon på 100% kan ikke ha svangerskapspenger'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getAllByText('Skal ha svangerskapspenger for arbeidsforholdet')[0]!);

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
  });

  it('skal ikke blokkere når en tidligere vurdert gyldig 100%-permisjon faller utenfor tilretteleggingsperioden', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    const svangerskapspengerTilrettelegging =
      stories.TilretteleggingMed100ProsentVelferdspermisjon.composed.args.svangerskapspengerTilrettelegging;

    const førsteArbeidsforhold = svangerskapspengerTilrettelegging.arbeidsforholdListe[0]!;

    // Permisjonen er alt vurdert som gyldig (erGyldig: true) i ei tidlegare lagring, men ligg no
    // heilt før tilretteleggingBehovFom (2020-03-17) og blir difor ikkje vist i permisjonstabellen.
    // Saksbehandlaren kan altså ikkje endre vurderinga, og skal heller ikkje blokkerast av henne.
    render(
      <TilretteleggingMed100ProsentVelferdspermisjon.Component
        submitCallback={lagre}
        svangerskapspengerTilrettelegging={{
          ...svangerskapspengerTilrettelegging,
          arbeidsforholdListe: [
            {
              ...førsteArbeidsforhold,
              skalBrukes: true,
              velferdspermisjoner: [
                {
                  permisjonFom: '2019-01-01',
                  permisjonTom: '2019-06-01',
                  permisjonsprosent: 100,
                  erGyldig: true,
                  type: 'VELFERDSPERMISJON',
                },
              ],
            },
            svangerskapspengerTilrettelegging.arbeidsforholdListe[1]!,
          ],
        }}
      />,
    );

    expect(await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver')).toBeInTheDocument();

    // Permisjonen er filtrert bort, så saksbehandlaren har ingen måte å endre vurderinga på
    expect(screen.queryByText('Velferdspermisjon')).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(
      screen.queryByText('Arbeidsforhold med gyldig permisjon på 100% kan ikke ha svangerskapspenger'),
    ).not.toBeInTheDocument();
  });

  it('skal lukke arbeidsforholdskortet når skalBrukes blir slått av', async () => {
    const { container } = render(<TilretteleggingMedVelferdspermisjon.Component />);

    expect(
      await screen.findByText('Kontroller opplysninger fra jordmor og arbeidsgiver og om velferdspermisjonene stemmer'),
    ).toBeInTheDocument();

    const ekspanderingsKnapp = container.querySelector<HTMLButtonElement>('button[aria-expanded="true"]');

    expect(ekspanderingsKnapp).toBeTruthy();

    await userEvent.click(screen.getByLabelText('Skal ha svangerskapspenger for arbeidsforholdet'));

    await waitFor(() =>
      expect(container.querySelector<HTMLButtonElement>('button[aria-expanded]')).toHaveAttribute(
        'aria-expanded',
        'false',
      ),
    );
  });

  it('skal kunne splitte et arbeidsforhold med flere stillinger i samme underenhet, bekrefte og deretter reversere splitten', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    render(<KanSplittes.Component submitCallback={lagre} />);

    // Før splitt: ett samlet arbeidsforhold med 80% stilling (60% + 20%) som kan splittes
    expect(await screen.findByRole('button', { name: 'Splitt til 2 arbeidsforhold' })).toBeInTheDocument();
    expect(screen.getByText('Flere arbeidsforhold')).toBeInTheDocument();
    expect(screen.getByText('80% stilling')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Splitt til 2 arbeidsforhold' }));

    // Etter splitt: to splittede arbeidsforhold med hver sin stillingsprosent
    expect(await screen.findAllByText('Splitt')).toHaveLength(2);
    expect(
      screen.getAllByRole('button', { name: 'Fjern splitt av tilrettelegging for 2 arbeidsforhold' }),
    ).toHaveLength(2);
    expect(screen.getByText('60% stilling')).toBeInTheDocument();
    expect(screen.getByText('20% stilling')).toBeInTheDocument();
    expect(screen.queryByText('Flere arbeidsforhold')).not.toBeInTheDocument();

    // Vurder velferdspermisjon og bekreft aksjonspunktet for de splittede arbeidsforholdene
    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));
    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'En begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      kode: AksjonspunktKode.VURDER_SVP_TILRETTELEGGING,
      begrunnelse: 'En begrunnelse',
      fødselsdato: undefined,
      termindato: '2020-11-06',
      bekreftetSvpArbeidsforholdList: [
        {
          arbeidsgiverReferanse: '999999999',
          avklarteOppholdPerioder: [],
          eksternArbeidsforholdReferanse: 'a',
          internArbeidsforholdReferanse: '999999999-a',
          kanTilrettelegges: true,
          skalBrukes: true,
          stillingsprosentStartTilrettelegging: 60,
          tilretteleggingBehovFom: '2020-03-17',
          tilretteleggingDatoer: [
            {
              fom: '2020-03-17',
              type: 'DELVIS_TILRETTELEGGING',
              mottattDato: '2020-02-20',
              kilde: 'SØKNAD',
              stillingsprosent: 50,
              overstyrtUtbetalingsgrad: 0,
            },
            {
              fom: '2020-08-15',
              type: 'HEL_TILRETTELEGGING',
              mottattDato: '2020-02-20',
              kilde: 'SØKNAD',
            },
          ],
          tilretteleggingId: undefined,
          uttakArbeidType: 'ORDINÆRT_ARBEID',
          velferdspermisjoner: [
            {
              permisjonFom: '2020-02-17',
              permisjonTom: '2020-07-12',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
              erGyldig: true,
            },
            {
              permisjonFom: '2019-08-06',
              permisjonTom: '2019-08-06',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
          ],
        },
        {
          arbeidsgiverReferanse: '999999999',
          avklarteOppholdPerioder: [],
          eksternArbeidsforholdReferanse: 'b',
          internArbeidsforholdReferanse: '999999999-b',
          kanTilrettelegges: true,
          skalBrukes: true,
          stillingsprosentStartTilrettelegging: 20,
          tilretteleggingBehovFom: '2020-03-17',
          tilretteleggingDatoer: [
            {
              fom: '2020-03-17',
              type: 'DELVIS_TILRETTELEGGING',
              mottattDato: '2020-02-20',
              kilde: 'SØKNAD',
              stillingsprosent: 50,
            },
            {
              fom: '2020-08-15',
              type: 'HEL_TILRETTELEGGING',
              mottattDato: '2020-02-20',
              kilde: 'SØKNAD',
            },
          ],
          tilretteleggingId: undefined,
          uttakArbeidType: 'ORDINÆRT_ARBEID',
          velferdspermisjoner: [
            {
              permisjonFom: '2019-10-03',
              permisjonTom: '2019-10-03',
              permisjonsprosent: 50,
              type: 'VELFERDSPERMISJON',
            },
          ],
        },
        {
          arbeidsgiverReferanse: '1111111',
          avklarteOppholdPerioder: [],
          eksternArbeidsforholdReferanse: undefined,
          internArbeidsforholdReferanse: undefined,
          kanTilrettelegges: true,
          skalBrukes: true,
          stillingsprosentStartTilrettelegging: 100,
          tilretteleggingBehovFom: '2020-03-17',
          tilretteleggingDatoer: [
            {
              fom: '2020-03-17',
              type: 'HEL_TILRETTELEGGING',
              mottattDato: '2020-02-20',
              kilde: 'SØKNAD',
            },
          ],
          tilretteleggingId: 1_116_962,
          uttakArbeidType: 'ORDINÆRT_ARBEID',
          velferdspermisjoner: [],
        },
      ],
    } satisfies BekreftSvangerskapspengerAp);

    // Reverser splitten og verifiser at vi er tilbake til ett samlet arbeidsforhold
    await userEvent.click(
      screen.getAllByRole('button', { name: 'Fjern splitt av tilrettelegging for 2 arbeidsforhold' })[0]!,
    );

    expect(await screen.findByRole('button', { name: 'Splitt til 2 arbeidsforhold' })).toBeInTheDocument();
    expect(screen.getByText('Flere arbeidsforhold')).toBeInTheDocument();
    expect(screen.getByText('80% stilling')).toBeInTheDocument();
    expect(screen.queryByText('Splitt')).not.toBeInTheDocument();
  });

  it('skal beholde ulagrede endringer i arbeidsforholdene når et arbeidsforhold splittes', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    render(<KanSplittes.Component submitCallback={lagre} />);

    expect(await screen.findByRole('button', { name: 'Splitt til 2 arbeidsforhold' })).toBeInTheDocument();

    await userEvent.click(screen.getByText('Ja'));
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));
    await userEvent.click(screen.getAllByLabelText('Skal ha svangerskapspenger for arbeidsforholdet')[1]!);

    await userEvent.click(screen.getByRole('button', { name: 'Splitt til 2 arbeidsforhold' }));
    expect(await screen.findAllByText('Splitt')).toHaveLength(2);

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'En begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    const ap = (lagre.mock.calls[0] as unknown as [BekreftSvangerskapspengerAp])[0];
    const [splittetA, splittetB, statoil] = ap.bekreftetSvpArbeidsforholdList;
    expect(splittetA?.internArbeidsforholdReferanse).toBe('999999999-a');
    expect(splittetA?.velferdspermisjoner.find(p => p.permisjonFom === '2020-02-17')?.erGyldig).toBe(true);
    expect(splittetB?.internArbeidsforholdReferanse).toBe('999999999-b');
    expect(statoil?.arbeidsgiverReferanse).toBe('1111111');
    expect(statoil?.skalBrukes).toBe(false);
  });

  it('skal beholde overstyrt utbetalingsgrad når bare datoen endres', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    render(<TilretteleggingMedOverstyrtUtbetalingsgrad.Component submitCallback={lagre} />);

    await userEvent.click(await screen.findByText('17.03.2020 - 31.05.2020'));
    expect(screen.getByRole('textbox', { name: 'Prosent svangerskapspenger' })).toHaveValue('30,00');

    const dato = screen.getByRole('textbox', { name: 'Fra og med' });
    await userEvent.type(dato, lagNyDato('18.03.2020'));
    fireEvent.blur(dato);
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));

    expect(await screen.findByText('18.03.2020 - 31.05.2020')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'En begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    const ap = (lagre.mock.calls[0] as unknown as [BekreftSvangerskapspengerAp])[0];
    expect(ap.bekreftetSvpArbeidsforholdList[0]!.tilretteleggingDatoer[0]).toEqual({
      fom: '2020-03-18',
      type: 'DELVIS_TILRETTELEGGING',
      mottattDato: '2020-02-20',
      kilde: 'ENDRET_AV_SAKSBEHANDLER',
      stillingsprosent: 50,
      overstyrtUtbetalingsgrad: 30,
    });
  });

  it('skal ikke lagre automatisk utregnet utbetalingsgrad som overstyrt når arbeidsprosenten endres', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    render(<TilretteleggingMedOverstyrtUtbetalingsgrad.Component submitCallback={lagre} />);

    await userEvent.click(await screen.findByText('01.06.2020 - 14.08.2020'));

    const arbeidsprosent = screen.getByRole('textbox', { name: 'Arbeidsprosent' });
    await userEvent.clear(arbeidsprosent);
    await userEvent.type(arbeidsprosent, '40');
    expect(screen.getByRole('textbox', { name: 'Prosent svangerskapspenger' })).toHaveValue('60,00');
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'En begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    const ap = (lagre.mock.calls[0] as unknown as [BekreftSvangerskapspengerAp])[0];
    const endretDato = ap.bekreftetSvpArbeidsforholdList[0]!.tilretteleggingDatoer[1];
    expect(endretDato).toEqual(
      expect.objectContaining({ fom: '2020-06-01', stillingsprosent: 40, kilde: 'REGISTRERT_AV_SAKSBEHANDLER' }),
    );
    expect(endretDato?.overstyrtUtbetalingsgrad).toBeUndefined();
  });

  it('skal lagre overstyrt utbetalingsgrad når saksbehandler endrer graden', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    render(<TilretteleggingMedOverstyrtUtbetalingsgrad.Component submitCallback={lagre} />);

    await userEvent.click(await screen.findByText('01.06.2020 - 14.08.2020'));

    const utbetalingsgrad = screen.getByRole('textbox', { name: 'Prosent svangerskapspenger' });
    await userEvent.clear(utbetalingsgrad);
    await userEvent.type(utbetalingsgrad, '70');
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'En begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    const ap = (lagre.mock.calls[0] as unknown as [BekreftSvangerskapspengerAp])[0];
    expect(ap.bekreftetSvpArbeidsforholdList[0]!.tilretteleggingDatoer[1]?.overstyrtUtbetalingsgrad).toBe(70);
  });

  it('skal ikke gjenopprette overstyrt utbetalingsgrad når arbeidsprosenten endres og settes tilbake', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    const svangerskapspengerTilrettelegging =
      stories.TilretteleggingMedOverstyrtUtbetalingsgrad.composed.args.svangerskapspengerTilrettelegging;
    const arbeidsforhold = svangerskapspengerTilrettelegging.arbeidsforholdListe[0]!;

    render(
      <TilretteleggingMedOverstyrtUtbetalingsgrad.Component
        submitCallback={lagre}
        svangerskapspengerTilrettelegging={{
          ...svangerskapspengerTilrettelegging,
          arbeidsforholdListe: [
            {
              ...arbeidsforhold,
              tilretteleggingDatoer: arbeidsforhold.tilretteleggingDatoer.map(dato =>
                dato.fom === '2020-06-01' ? { ...dato, overstyrtUtbetalingsgrad: 70 } : dato,
              ),
            },
          ],
        }}
      />,
    );

    await userEvent.click(await screen.findByText('01.06.2020 - 14.08.2020'));
    const utbetalingsgrad = screen.getByRole('textbox', { name: 'Prosent svangerskapspenger' });
    expect(utbetalingsgrad).toHaveValue('70,00');

    const arbeidsprosent = screen.getByRole('textbox', { name: 'Arbeidsprosent' });
    await userEvent.clear(arbeidsprosent);
    await userEvent.type(arbeidsprosent, '40');
    await userEvent.clear(arbeidsprosent);
    await userEvent.type(arbeidsprosent, '50');
    expect(utbetalingsgrad).toHaveValue('50,00');
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'En begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    const ap = (lagre.mock.calls[0] as unknown as [BekreftSvangerskapspengerAp])[0];
    const endretDato = ap.bekreftetSvpArbeidsforholdList[0]!.tilretteleggingDatoer[1];
    expect(endretDato?.stillingsprosent).toBe(50);
    expect(endretDato?.overstyrtUtbetalingsgrad).toBeUndefined();
  });

  it('skal sende overstyrt utbetalingsgrad for splittet arbeidsforhold uten arbeidsprosent, også når graden er 100', async () => {
    const lagre = vi.fn(() => Promise.resolve());
    const svangerskapspengerTilrettelegging =
      stories.TilretteleggingMedOverstyrtUtbetalingsgrad.composed.args.svangerskapspengerTilrettelegging;
    const arbeidsforhold = svangerskapspengerTilrettelegging.arbeidsforholdListe[0]!;

    render(
      <TilretteleggingMedOverstyrtUtbetalingsgrad.Component
        submitCallback={lagre}
        svangerskapspengerTilrettelegging={{
          ...svangerskapspengerTilrettelegging,
          arbeidsforholdListe: [
            {
              ...arbeidsforhold,
              tilretteleggingDatoer: [
                {
                  fom: '2020-03-17',
                  type: 'DELVIS_TILRETTELEGGING',
                  mottattDato: '2020-02-20',
                  kilde: 'SØKNAD',
                  overstyrtUtbetalingsgrad: 30,
                },
              ],
            },
            {
              ...arbeidsforhold,
              internArbeidsforholdReferanse: 'annen-ref',
              eksternArbeidsforholdReferanse: 'annen-ekstern-ref',
            },
          ],
        }}
      />,
    );

    await userEvent.click(await screen.findByText('17.03.2020 - 15.10.2020'));

    const utbetalingsgrad = screen.getByRole('textbox', { name: 'Prosent svangerskapspenger' });
    await userEvent.clear(utbetalingsgrad);
    await userEvent.type(utbetalingsgrad, '100');
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'En begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    const ap = (lagre.mock.calls[0] as unknown as [BekreftSvangerskapspengerAp])[0];
    expect(ap.bekreftetSvpArbeidsforholdList[0]!.tilretteleggingDatoer[0]?.overstyrtUtbetalingsgrad).toBe(100);
  });
});
