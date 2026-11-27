import { composeStories } from '@storybook/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { lagFagsak } from '@navikt/fp-storybook-utils';
import type { FaktaUttakPeriode } from '@navikt/fp-types';
import type { BekreftUttaksperioderAp } from '@navikt/fp-types-avklar-aksjonspunkter';
import { notEmpty } from '@navikt/fp-utils';

import * as stories from './UttakFaktaIndex.stories';

const {
  VisUttaksperiodeUtenAksjonspunkt,
  VisUttaksperiodeUtenAksjonspunktKanOverstyre,
  VisUttaksperiodeMedAksjonspunkt,
  VisUtsettelseperiodeMedAksjonspunkt,
  VisGradertOverføringsperiodeMedAksjonspunkt,
  VisAksjonspunktDerIngenPerioderFinnes,
  VisAksjonspunktDerArbeidsfoholdErUkjentVedGradering,
  VisPanelDerAksjonspunktErLøstOgBehandlingAvsluttet,
} = composeStories(stories);

describe('UttakFaktaIndex', () => {
  it('skal validere mot startdato etter at perioden for tapte dager er slettet', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(
      <VisUttaksperiodeMedAksjonspunkt
        submitCallback={lagre}
        ytelsefordeling={{
          førsteUttaksdato: '2024-10-28',
          startDatoForPermisjon: '2025-01-01',
          dekningsgrader: {
            avklartDekningsgrad: 80,
            søker: {
              dekningsgrad: 80,
              søknadsdato: '2025-01-01',
            },
          },
        }}
        uttakKontrollerFaktaPerioder={[
          {
            fom: '2024-10-28',
            tom: '2024-12-31',
            uttakPeriodeType: 'FORELDREPENGER',
            flerbarnsdager: false,
            periodeKilde: 'SØKNAD',
          },
          {
            fom: '2025-01-01',
            tom: '2025-01-31',
            uttakPeriodeType: 'FORELDREPENGER',
            flerbarnsdager: false,
            periodeKilde: 'SØKNAD',
          },
        ]}
      />,
    );

    await userEvent.click(screen.getAllByTitle('Vis mer')[0]!);
    await userEvent.click(screen.getByText('Slett periode'));
    await userEvent.click(screen.getByText('OK'));
    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
  });

  it('skal ikke tillate oppholdsperiode før første uttaksdato for far', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(
      <VisAksjonspunktDerIngenPerioderFinnes
        submitCallback={lagre}
        fagsak={lagFagsak({ relasjonsRolleType: 'FARA' })}
        uttakKontrollerFaktaPerioder={[
          {
            fom: '2022-01-10',
            tom: '2022-01-30',
            oppholdÅrsak: 'UTTAK_FEDREKVOTE_ANNEN_FORELDER',
            flerbarnsdager: false,
            periodeKilde: 'SAKSBEHANDLER',
          },
          {
            fom: '2022-01-31',
            tom: '2022-02-28',
            uttakPeriodeType: 'FEDREKVOTE',
            flerbarnsdager: false,
            periodeKilde: 'SØKNAD',
          },
        ]}
      />,
    );

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    expect(
      await screen.findByText('En periode kan ikke starte før første uttaksdato (31.01.2022)'),
    ).toBeInTheDocument();
    expect(screen.getByText('Bekreft og fortsett').closest('button')).toBeDisabled();
  });

  it('skal vise feilmelding om fødselsdato når mor har periode før fødsel', async () => {
    render(
      <VisAksjonspunktDerIngenPerioderFinnes
        fagsak={lagFagsak({
          familiehendelse: { hendelseType: 'FODSL', hendelseDato: '2022-01-17', antallBarn: 1, dødfødsel: false },
        })}
        uttakKontrollerFaktaPerioder={[
          {
            fom: '2022-01-10',
            tom: '2022-01-30',
            uttakPeriodeType: 'FORELDREPENGER_FØR_FØDSEL',
            flerbarnsdager: false,
            periodeKilde: 'SAKSBEHANDLER',
          },
          {
            fom: '2022-01-31',
            tom: '2022-02-28',
            uttakPeriodeType: 'MØDREKVOTE',
            flerbarnsdager: false,
            periodeKilde: 'SØKNAD',
          },
        ]}
      />,
    );

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    expect(await screen.findByText('En periode kan ikke starte før fødselsdato (17.01.2022)')).toBeInTheDocument();
  });

  it('skal vise tabellrader som ikke kan ekspanderes når det ikke er aksjonspunkt', async () => {
    render(<VisUttaksperiodeUtenAksjonspunkt />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    expect(screen.getByTitle('Vis mer')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Rediger fakta om uttak' })).not.toBeInTheDocument();
  });

  it('skal kunne redigere når det ikke er aksjonspunkter og endringsdato er satt', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisUttaksperiodeUtenAksjonspunktKanOverstyre submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    expect(screen.getByTitle('Vis mer')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Rediger fakta om uttak' }));

    expect(await screen.findByText('Legg til periode')).toBeInTheDocument();

    expect(screen.getByTitle('Vis mer')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.clear(periodeFra);
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    await userEvent.click(screen.getByText('Samtidig uttaksprosent'));

    await userEvent.type(screen.getAllByLabelText('Samtidig uttaksprosent')[1]!, '10');

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, [
      {
        kode: '6065',
        begrunnelse: 'Dette er en begrunnelse',
        perioder: [
          {
            fom: '2022-01-31',
            tom: '2022-12-01',
            periodeKilde: 'SAKSBEHANDLER',
            samtidigUttaksprosent: 10,
            uttakPeriodeType: 'MØDREKVOTE',
            arbeidsforhold: undefined,
            arbeidstidsprosent: undefined,
            flerbarnsdager: false,
          },
        ] satisfies FaktaUttakPeriode[],
      },
    ]);
  });

  it('skal få aksjonspunkt der en må justere fom dato til avklart startdato', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisUttaksperiodeMedAksjonspunkt submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    expect(
      screen.getByText('Første periode starter ikke på avklart startdato 31.01.2022. Legg inn periode fra startdato'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getAllByTitle('Vis mer')[0]!);

    expect(await screen.findByText('Periode til')).toBeInTheDocument();

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.clear(periodeFra);
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, [
      {
        kode: '5065',
        begrunnelse: 'Dette er en begrunnelse',
        perioder: [
          {
            fom: '2022-01-31',
            tom: '2022-12-01',
            periodeKilde: 'SAKSBEHANDLER',
            samtidigUttaksprosent: 80,
            uttakPeriodeType: 'MØDREKVOTE',
            arbeidsforhold: {
              arbeidType: 'ORDINÆRT_ARBEID',
              arbeidsgiverReferanse: '910909088',
            },
            arbeidstidsprosent: 10,
            flerbarnsdager: true,
          },
          {
            fom: '2022-12-02',
            tom: '2022-12-10',
            periodeKilde: 'SØKNAD',
            uttakPeriodeType: 'MØDREKVOTE',
            arbeidsforhold: {
              arbeidType: 'ORDINÆRT_ARBEID',
              arbeidsgiverReferanse: '910909088',
            },
            arbeidstidsprosent: 50,
            flerbarnsdager: false,
          },
          {
            fom: '2022-12-11',
            tom: '2022-12-20',
            periodeKilde: 'SØKNAD',
            uttakPeriodeType: 'MØDREKVOTE',
            arbeidsforhold: {
              arbeidType: 'ORDINÆRT_ARBEID',
              arbeidsgiverReferanse: '910909088',
            },
            arbeidstidsprosent: 50,
            flerbarnsdager: false,
          },
        ] satisfies FaktaUttakPeriode[],
      },
    ]);
  });

  it('skal vise aksjonspunkt når det ikke finnes perioder og så legge til en periode', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisAksjonspunktDerIngenPerioderFinnes submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    expect(
      screen.getByText('Ingen perioder å vurdere. Vurder om behandlingen er feilopprettet og kan henlegges'),
    ).toBeInTheDocument();
    expect(screen.getByText('Perioder')).toBeInTheDocument();
    expect(screen.getByText('Ingen perioder lagt til.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    expect(screen.queryByAltText('Vis mer')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Legg til periode'));

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    const periodeTil = screen.getByLabelText('Periode til');
    await userEvent.type(periodeTil, '14.12.2022');
    fireEvent.blur(periodeTil);

    await userEvent.click(screen.getByText('Opphold'));

    await userEvent.selectOptions(screen.getByLabelText('Årsak'), 'UTTAK_FEDREKVOTE_ANNEN_FORELDER');

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, [
      {
        kode: '5064',
        begrunnelse: 'Dette er en begrunnelse',
        perioder: [
          {
            fom: '2022-01-31',
            tom: '2022-12-14',
            periodeKilde: 'SAKSBEHANDLER',
            arbeidsforhold: undefined,
            morsAktivitet: undefined,
            oppholdÅrsak: 'UTTAK_FEDREKVOTE_ANNEN_FORELDER',
          },
        ],
      },
    ]);
  });

  it('skal kun slette valgt periode når flere nye perioder er lagt til', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisAksjonspunktDerIngenPerioderFinnes submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    const leggTilOppholdsperiode = async (fom: string, tom: string) => {
      await userEvent.click(screen.getByText('Legg til periode'));
      const periodeFra = screen.getByLabelText('Periode fra');
      await userEvent.type(periodeFra, fom);
      fireEvent.blur(periodeFra);
      const periodeTil = screen.getByLabelText('Periode til');
      await userEvent.type(periodeTil, tom);
      fireEvent.blur(periodeTil);
      await userEvent.click(screen.getByText('Opphold'));
      await userEvent.selectOptions(screen.getByLabelText('Årsak'), 'UTTAK_FEDREKVOTE_ANNEN_FORELDER');
      await userEvent.click(screen.getByText('Oppdater'));
    };

    await leggTilOppholdsperiode('31.01.2022', '28.02.2022');
    await leggTilOppholdsperiode('01.03.2022', '31.03.2022');

    expect(screen.getAllByTitle('Vis mer')).toHaveLength(2);

    await userEvent.click(screen.getAllByTitle('Vis mer')[1]!);
    await userEvent.click(screen.getByText('Slett periode'));
    await userEvent.click(screen.getByText('OK'));

    expect(screen.getAllByTitle('Vis mer')).toHaveLength(1);

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));

    const [aksjonspunktSendtInn] = (lagre.mock.calls[0] as unknown as [BekreftUttaksperioderAp[]])[0];
    const perioder = notEmpty(aksjonspunktSendtInn).perioder;
    expect(perioder).toHaveLength(1);
    expect(perioder[0]).toEqual(
      expect.objectContaining({ fom: '2022-01-31', tom: '2022-02-28', oppholdÅrsak: 'UTTAK_FEDREKVOTE_ANNEN_FORELDER' }),
    );
    expect(perioder[0]).not.toHaveProperty('id');
    expect(perioder[0]).not.toHaveProperty('originalFom');
    expect(perioder[0]).not.toHaveProperty('aksjonspunktType');
  });

  it('skal ikke sende med utsettelsesårsak når periodetype endres fra utsettelse tilbake til uttak', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisUttaksperiodeUtenAksjonspunktKanOverstyre submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Rediger fakta om uttak' }));
    await userEvent.click(screen.getByTitle('Vis mer'));

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.clear(periodeFra);
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    await userEvent.click(screen.getByText('Utsettelse'));
    await userEvent.selectOptions(screen.getByLabelText('Årsak'), 'ARBEID');

    await userEvent.click(screen.getByText('Uttak'));
    await userEvent.selectOptions(screen.getByLabelText('Stønadskonto'), 'MØDREKVOTE');

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));

    const [aksjonspunktSendtInn] = (lagre.mock.calls[0] as unknown as [BekreftUttaksperioderAp[]])[0];
    const oppdatertPeriode = notEmpty(aksjonspunktSendtInn).perioder.find(periode => periode.fom === '2022-01-31');
    expect(oppdatertPeriode).toEqual(expect.objectContaining({ uttakPeriodeType: 'MØDREKVOTE' }));
    expect(oppdatertPeriode?.utsettelseÅrsak).toBeUndefined();
    expect(oppdatertPeriode?.overføringÅrsak).toBeUndefined();
    expect(oppdatertPeriode?.oppholdÅrsak).toBeUndefined();
  });

  it('skal få aksjonspunkt der arbeidsforholdet i periode er ukjent', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisAksjonspunktDerArbeidsfoholdErUkjentVedGradering submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    expect(screen.getByText('Gradering av ukjent arbeidsforhold. Vurder gradering')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(
      await screen.findByText('Arbeidsgiver oppgitt for perioden er ukjent. Referanse: 91090823'),
    ).toBeInTheDocument();

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.clear(periodeFra);
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    await userEvent.selectOptions(screen.getByLabelText('Arbeidsgiver'), '910909088-ORDINÆRT_ARBEID');

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, [
      {
        kode: '5063',
        begrunnelse: 'Dette er en begrunnelse',
        perioder: [
          {
            fom: '2022-01-31',
            tom: '2022-12-01',
            periodeKilde: 'SAKSBEHANDLER',
            samtidigUttaksprosent: undefined,
            uttakPeriodeType: 'MØDREKVOTE',
            arbeidsforhold: {
              arbeidType: 'ORDINÆRT_ARBEID',
              arbeidsgiverReferanse: '910909088',
            },
            arbeidstidsprosent: 50,
            flerbarnsdager: false,
          },
        ] satisfies FaktaUttakPeriode[],
      },
    ]);
  });

  it('skal sende arbeidstidsprosent og samtidig uttaksprosent som tall ved innsending', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisUttaksperiodeMedAksjonspunkt submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    await userEvent.click(screen.getAllByTitle('Vis mer')[0]!);

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.clear(periodeFra);
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    const arbeidstidsprosent = screen.getByLabelText('Gradering %');
    await userEvent.clear(arbeidstidsprosent);
    await userEvent.type(arbeidstidsprosent, '12');

    // Label "Samtidig uttaksprosent" er delt mellom ein checkbox og talfeltet - hent ut talfeltet spesifikt.
    const samtidigUttaksprosent = screen.getByRole('textbox', { name: 'Samtidig uttaksprosent' });
    await userEvent.clear(samtidigUttaksprosent);
    await userEvent.type(samtidigUttaksprosent, '34');

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));

    const [aksjonspunktSendtInn] = (lagre.mock.calls[0] as unknown as [BekreftUttaksperioderAp[]])[0];
    const oppdatertPeriode = notEmpty(aksjonspunktSendtInn).perioder.find(periode => periode.arbeidstidsprosent === 12);
    expect(oppdatertPeriode).toEqual(expect.objectContaining({ arbeidstidsprosent: 12, samtidigUttaksprosent: 34 }));
  });

  it('skal vise og sende inn gradering for overføring ved sykdom hos annen forelder', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisGradertOverføringsperiodeMedAksjonspunkt submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();
    expect(screen.getByText('Mødrekvoten - Gradert 40%')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(await screen.findByLabelText('Gradering %')).toBeInTheDocument();
    expect(screen.getByLabelText('Gradering')).toBeChecked();
    expect(screen.getByLabelText('Arbeidsgiver')).toBeInTheDocument();
    expect(screen.queryByLabelText('Samtidig uttaksprosent')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Flerbarnsdager')).not.toBeInTheDocument();

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.clear(periodeFra);
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    const arbeidstidsprosent = screen.getByLabelText('Gradering %');
    await userEvent.clear(arbeidstidsprosent);
    await userEvent.type(arbeidstidsprosent, '25');

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));

    const [aksjonspunktSendtInn] = (lagre.mock.calls[0] as unknown as [BekreftUttaksperioderAp[]])[0];
    const oppdatertPeriode = notEmpty(aksjonspunktSendtInn).perioder.find(periode => periode.fom === '2022-01-31');
    expect(oppdatertPeriode).toEqual(
      expect.objectContaining({
        uttakPeriodeType: 'MØDREKVOTE',
        overføringÅrsak: 'SYKDOM_ANNEN_FORELDER',
        arbeidstidsprosent: 25,
        arbeidsforhold: {
          arbeidsgiverReferanse: '910909088',
          arbeidType: 'ORDINÆRT_ARBEID',
        },
      }),
    );
    expect(oppdatertPeriode?.samtidigUttaksprosent).toBeUndefined();
    expect(oppdatertPeriode?.flerbarnsdager).toBeUndefined();
  });

  it('skal ikke sende inn gradering når overføringsårsak endres til en årsak uten gradering', async () => {
    const lagre = vi.fn(() => Promise.resolve());

    render(<VisGradertOverføringsperiodeMedAksjonspunkt submitCallback={lagre} />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    const periodeFra = screen.getByLabelText('Periode fra');
    await userEvent.clear(periodeFra);
    await userEvent.type(periodeFra, '31.01.2022');
    fireEvent.blur(periodeFra);

    await userEvent.selectOptions(screen.getByLabelText('Årsak'), 'INSTITUSJONSOPPHOLD_ANNEN_FORELDER');
    expect(screen.getByLabelText('Gradering %')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Årsak'), 'IKKE_RETT_ANNEN_FORELDER');
    expect(screen.queryByLabelText('Gradering')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Gradering %')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Arbeidsgiver')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');
    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));

    const [aksjonspunktSendtInn] = (lagre.mock.calls[0] as unknown as [BekreftUttaksperioderAp[]])[0];
    const oppdatertPeriode = notEmpty(aksjonspunktSendtInn).perioder.find(periode => periode.fom === '2022-01-31');
    expect(oppdatertPeriode).toEqual(
      expect.objectContaining({ uttakPeriodeType: 'MØDREKVOTE', overføringÅrsak: 'IKKE_RETT_ANNEN_FORELDER' }),
    );
    expect(oppdatertPeriode?.arbeidstidsprosent).toBeUndefined();
    expect(oppdatertPeriode?.arbeidsforhold).toBeUndefined();
  });

  it('skal vise ulike felter for ulike periodetyper', async () => {
    render(<VisUtsettelseperiodeMedAksjonspunkt />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(await screen.findByText('Periodetype')).toBeInTheDocument();

    // For periodetype = Utsettelse
    expect(screen.getByLabelText('Årsak')).toBeInTheDocument();
    expect(screen.queryByLabelText('Mors aktivitet')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Stønadskonto')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Gradering %')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Arbeidsgiver')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Samtidig uttaksprosent')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Flerbarnsdager')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Overføring'));

    expect(await screen.findByLabelText('Stønadskonto')).toBeInTheDocument();
    expect(screen.getByLabelText('Årsak')).toBeInTheDocument();
    expect(screen.queryByLabelText('Mors aktivitet')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Gradering %')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Arbeidsgiver')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Samtidig uttaksprosent')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Flerbarnsdager')).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Årsak'), 'SYKDOM_ANNEN_FORELDER');
    expect(await screen.findByLabelText('Gradering')).toBeInTheDocument();
    expect(screen.queryByLabelText('Samtidig uttaksprosent')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Flerbarnsdager')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Uttak'));

    expect(await screen.findByLabelText('Gradering')).toBeInTheDocument();
    expect(screen.getByLabelText('Samtidig uttaksprosent')).toBeInTheDocument();
    expect(screen.getByLabelText('Stønadskonto')).toBeInTheDocument();
    expect(screen.queryByLabelText('Gradering %')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Mors aktivitet')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Flerbarnsdager')).toBeInTheDocument();
    expect(screen.queryByLabelText('Årsak')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Gradering'));
    expect(await screen.findByLabelText('Gradering %')).toBeInTheDocument();
    expect(screen.getByLabelText('Arbeidsgiver')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Samtidig uttaksprosent'));
    expect(await screen.findAllByLabelText('Samtidig uttaksprosent')).toHaveLength(2);

    await userEvent.click(screen.getByText('Opphold'));

    expect(screen.getByLabelText('Årsak')).toBeInTheDocument();
    expect(screen.queryByLabelText('Mors aktivitet')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Stønadskonto')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Gradering %')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Arbeidsgiver')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Samtidig uttaksprosent')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Flerbarnsdager')).not.toBeInTheDocument();
  });

  it('skal vise periode der aksjonspunkt er løst og behandlingen er avsluttet', async () => {
    render(<VisPanelDerAksjonspunktErLøstOgBehandlingAvsluttet />);

    expect(await screen.findByText('Fakta om uttak')).toBeInTheDocument();

    expect(screen.queryByText('Bekreft og fortsett')).not.toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(await screen.findByText('Periodetype')).toBeInTheDocument();
    expect(screen.queryByRole('input')).not.toBeInTheDocument();
    expect(screen.queryByText('Oppdater')).not.toBeInTheDocument();
  });
});
