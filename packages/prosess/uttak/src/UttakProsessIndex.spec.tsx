import { type ComponentProps, useState } from 'react';

import { composeStories, composeStory } from '@storybook/react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { UttakStonadskontoer } from '@navikt/fp-types';

import { UttakProsessIndex } from './UttakProsessIndex';
import * as stories from './UttakProsessIndex.stories';

const {
  AksjonspunktDerValgtStønadskontoIkkeFinnes,
  PeriodeMedGraderingUtenAksjonspunkt,
  StønadskontoMedUgyldigForbruk,
  VisAdvarselNårProsentIArbeidTotaltErMindreEnn100Prosent,
  VisAdvarselNårUtbetalingsgradOgProsentArbeidOverstiger100Prosent,
  VisOppholdsperiode,
} = composeStories(stories);

const settUtbetalingsgrader = async (verdier: string[]) => {
  const inputFelter = screen.getAllByRole('textbox', { name: 'Utbetalingsgrad i prosent' });
  for (const [index, verdi] of verdier.entries()) {
    await userEvent.clear(inputFelter[index]!);
    await userEvent.type(inputFelter[index]!, verdi);
  }
};

const UttakMedPanelbytte = (props: ComponentProps<typeof UttakProsessIndex>) => {
  const [visUttak, setVisUttak] = useState(true);
  return (
    <>
      <button onClick={() => setVisUttak(!visUttak)}>{visUttak ? 'Lukk uttak' : 'Åpne uttak'}</button>
      {visUttak && <UttakProsessIndex {...props} />}
    </>
  );
};

const GjenåpnetUttak = composeStory(
  {
    ...stories.AksjonspunktDerValgtStønadskontoIkkeFinnes,
    render: args => <UttakMedPanelbytte {...args} />,
  },
  stories.default,
);

const UttakMedTomSaldoForEttArbeidsforhold = composeStory(
  {
    ...stories.AksjonspunktDerValgtStønadskontoIkkeFinnes,
    render: args => (
      <UttakProsessIndex
        {...args}
        uttaksresultat={{
          ...args.uttaksresultat,
          perioderSøker: args.uttaksresultat.perioderSøker.map((periode, index) =>
            index === 1
              ? {
                  ...periode,
                  manuellBehandlingÅrsak: '5001',
                  periodeType: 'MØDREKVOTE',
                  periodeResultatType: 'MANUELL_BEHANDLING',
                }
              : periode,
          ),
        }}
      />
    ),
  },
  stories.default,
);

const forventetInnsendingEtterNyVurdering = [
  expect.objectContaining({
    perioder: [
      expect.objectContaining({ begrunnelse: 'Ny vurdering' }),
      expect.objectContaining({ fom: '2022-11-10' }),
    ],
  }),
];

const fullførForespørsel = (fullfør: () => void) => act(() => Promise.resolve().then(fullfør));

const oppdaterManuellPeriode = async () => {
  for (const input of screen.getAllByRole('textbox', { name: 'Utbetalingsgrad i prosent' })) {
    await userEvent.clear(input);
    await userEvent.type(input, '0');
  }
  await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');
  await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));
};

const endrePeriodePåNytt = async () => {
  await userEvent.click(screen.getByRole('button', { name: /fra 20.10.2022 til 09.11.2022/ }));
  await userEvent.clear(screen.getByLabelText('Vurdering'));
  await userEvent.type(screen.getByLabelText('Vurdering'), 'Ny vurdering');
  await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));
};

describe('UttakProsessIndex', () => {
  it('skal bruke felles tidslinjekontroller uten å endre valgt uttaksperiode', async () => {
    render(<PeriodeMedGraderingUtenAksjonspunkt />);

    await userEvent.click(screen.getByRole('button', { name: /fra 13\.12\.2019 til 23\.01\.2020/ }));

    const forrige = screen.getByRole('button', { name: 'Scroll til venstre' });
    const neste = screen.getByRole('button', { name: 'Scroll til høyre' });
    const valgtPeriode = screen.getByText('13.12.2019 - 23.01.2020');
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

  it('skal aktivere overstyring én gang med knapp for å redigere uttaksperioder', async () => {
    render(<PeriodeMedGraderingUtenAksjonspunkt />);

    const redigeringsknapp = screen.getByRole('button', { name: 'Rediger uttaksperioder' });
    expect(redigeringsknapp).toBeEnabled();

    await userEvent.click(redigeringsknapp);

    expect(redigeringsknapp).toBeDisabled();
    await userEvent.click(redigeringsknapp);
    expect(redigeringsknapp).toBeDisabled();
  });

  it('skal skjule redigeringsknappen når det finnes et åpent aksjonspunkt som ikke gjelder overstyring', () => {
    render(<AksjonspunktDerValgtStønadskontoIkkeFinnes />);

    expect(screen.queryByRole('button', { name: 'Rediger uttaksperioder' })).not.toBeInTheDocument();
  });

  it('skal skjule redigeringsknappen og bekreft-knappen når skrivebeskyttet etter at redigering er aktivert', async () => {
    const { rerender } = render(<PeriodeMedGraderingUtenAksjonspunkt />);

    await userEvent.click(screen.getByRole('button', { name: 'Rediger uttaksperioder' }));

    rerender(<PeriodeMedGraderingUtenAksjonspunkt isReadOnly />);

    expect(screen.queryByRole('button', { name: 'Rediger uttaksperioder' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bekreft og fortsett' })).not.toBeInTheDocument();
  });

  it('skal skjule redigeringsknappen i skrivebeskyttet modus', () => {
    render(<PeriodeMedGraderingUtenAksjonspunkt isReadOnly />);

    expect(screen.queryByRole('button', { name: 'Rediger uttaksperioder' })).not.toBeInTheDocument();
  });

  it('skal ikke beregne saldo på nytt ved gjenåpning uten periodeendringer', async () => {
    const oppdaterStønadskontoer = vi.fn();
    render(<GjenåpnetUttak oppdaterStønadskontoer={oppdaterStønadskontoer} />);

    await userEvent.click(screen.getByRole('button', { name: 'Lukk uttak' }));
    await userEvent.click(screen.getByRole('button', { name: 'Åpne uttak' }));

    expect(oppdaterStønadskontoer).not.toHaveBeenCalled();
    expect(screen.getByText('Disponible stønadsdager (u/d)')).toBeInTheDocument();
  });

  it('skal beholde valgt konto og vise nye kontodetaljer etter saldooppdatering', async () => {
    const saldo = Promise.withResolvers<UttakStonadskontoer>();
    render(<AksjonspunktDerValgtStønadskontoIkkeFinnes oppdaterStønadskontoer={() => saldo.promise} />);

    await userEvent.click(screen.getByText('Mødrekvote'));
    expect(screen.getByRole('cell', { name: '7/0' })).toBeInTheDocument();

    await oppdaterManuellPeriode();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    const konto = stories.default.args.uttakStonadskontoer.stønadskonti.MØDREKVOTE;
    await fullførForespørsel(() =>
      saldo.resolve({
        ...stories.default.args.uttakStonadskontoer,
        stønadskonti: {
          ...stories.default.args.uttakStonadskontoer.stønadskonti,
          MØDREKVOTE: {
            ...konto,
            saldo: 30,
            aktivitetSaldoDtoList: konto.aktivitetSaldoDtoList.map(aktivitet => ({ ...aktivitet, saldo: 30 })),
          },
        },
      }),
    );

    expect(screen.getByRole('tab', { name: /Mødrekvote/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('cell', { name: '6/0' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: '7/0' })).not.toBeInTheDocument();
  });

  it('skal skjule saldohjelp frem til siste saldo er hentet uten å skjule annen hjelp eller nullstille skjemaet', async () => {
    const første = Promise.withResolvers<UttakStonadskontoer>();
    const nyttForsøk = Promise.withResolvers<UttakStonadskontoer>();
    const oppdaterStønadskontoer = vi.fn().mockReturnValueOnce(første.promise).mockReturnValueOnce(nyttForsøk.promise);
    const lagSaldo = (arbeidsgiverMedTomSaldo: string): UttakStonadskontoer => ({
      ...stories.default.args.uttakStonadskontoer,
      stønadskonti: {
        ...stories.default.args.uttakStonadskontoer.stønadskonti,
        MØDREKVOTE: {
          ...stories.default.args.uttakStonadskontoer.stønadskonti.MØDREKVOTE,
          aktivitetSaldoDtoList: ['910909088', '994884174'].map(arbeidsgiverReferanse => ({
            aktivitetIdentifikator: { uttakArbeidType: 'ORDINÆRT_ARBEID', arbeidsgiverReferanse },
            saldo: arbeidsgiverReferanse === arbeidsgiverMedTomSaldo ? 0 : 35,
          })),
        },
      },
    });
    const annenHjelp =
      'Ikke gyldig grunn for uttak av denne stønadskontoen. Vurder bruk av annen stønadskonto eller avslå perioden.';

    render(
      <UttakMedTomSaldoForEttArbeidsforhold
        uttakStonadskontoer={lagSaldo('910909088')}
        oppdaterStønadskontoer={oppdaterStønadskontoer}
      />,
    );

    expect(screen.getByText(annenHjelp)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Neste' }));
    expect(screen.getByText(/BEDRIFT AS er tom for stønadsdager/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Forrige' }));

    await oppdaterManuellPeriode();
    expect(screen.getByText('Oppdaterer saldo. Vent før du bekrefter uttaket.')).toBeInTheDocument();
    expect(screen.queryByText(/er tom for stønadsdager/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Vurdering')).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Forrige' }));
    expect(screen.getByText(annenHjelp)).toBeInTheDocument();
    expect(screen.getByLabelText('Vurdering')).toHaveValue('Dette er en vurdering');
    await userEvent.click(screen.getByRole('button', { name: 'Neste' }));
    await userEvent.type(screen.getByLabelText('Vurdering'), 'Vurdering under saldooppdatering');

    await fullførForespørsel(() => første.reject(new Error('Saldokallet feilet')));
    expect(screen.getByText(/Kunne ikke oppdatere saldo/)).toBeInTheDocument();
    expect(screen.queryByText(/er tom for stønadsdager/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Vurdering')).toHaveValue('Vurdering under saldooppdatering');
    await userEvent.click(screen.getByRole('button', { name: 'Forrige' }));
    expect(screen.getByText(annenHjelp)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Neste' }));
    await userEvent.type(screen.getByLabelText('Vurdering'), 'Vurdering under saldooppdatering');

    await userEvent.click(screen.getByRole('button', { name: 'Prøv å oppdatere saldo på nytt' }));
    expect(oppdaterStønadskontoer).toHaveBeenCalledTimes(2);
    expect(oppdaterStønadskontoer.mock.calls[1]).toEqual(oppdaterStønadskontoer.mock.calls[0]);
    expect(screen.queryByText(/er tom for stønadsdager/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Vurdering')).toHaveValue('Vurdering under saldooppdatering');
    expect(screen.getByRole('button', { name: 'Oppdater' })).toBeEnabled();

    await fullførForespørsel(() => nyttForsøk.resolve(lagSaldo('994884174')));
    expect(screen.getByText(/Nav er tom for stønadsdager/)).toBeInTheDocument();
    expect(screen.queryByText(/BEDRIFT AS er tom for stønadsdager/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Vurdering')).toHaveValue('Vurdering under saldooppdatering');
    expect(screen.getByRole('button', { name: 'Oppdater' })).toBeEnabled();
  });

  it('skal hente saldo for mellomlagrede perioder og tillate nytt forsøk etter feil ved gjenåpning', async () => {
    const gjenåpning = Promise.withResolvers<UttakStonadskontoer>();
    const nyttForsøk = Promise.withResolvers<UttakStonadskontoer>();
    const oppdaterStønadskontoer = vi
      .fn()
      .mockResolvedValueOnce(stories.default.args.uttakStonadskontoer)
      .mockReturnValueOnce(gjenåpning.promise)
      .mockReturnValueOnce(nyttForsøk.promise);
    const lagre = vi.fn().mockResolvedValue(undefined);
    render(<GjenåpnetUttak oppdaterStønadskontoer={oppdaterStønadskontoer} submitCallback={lagre} />);

    await oppdaterManuellPeriode();
    await userEvent.click(screen.getByRole('button', { name: 'Lukk uttak' }));
    await userEvent.click(screen.getByRole('button', { name: 'Åpne uttak' }));

    expect(oppdaterStønadskontoer).toHaveBeenCalledTimes(2);
    expect(oppdaterStønadskontoer.mock.calls[1]).toEqual(oppdaterStønadskontoer.mock.calls[0]);
    expect(screen.queryByText('Disponible stønadsdager (u/d)')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();

    await fullførForespørsel(() => gjenåpning.reject(new Error('Saldokallet feilet')));
    expect(screen.getByText(/Kunne ikke oppdatere saldo/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Prøv å oppdatere saldo på nytt' }));
    expect(oppdaterStønadskontoer.mock.calls[2]).toEqual(oppdaterStønadskontoer.mock.calls[0]);
    await fullførForespørsel(() => nyttForsøk.resolve(stories.default.args.uttakStonadskontoer));

    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));
    expect(lagre).toHaveBeenCalledExactlyOnceWith([
      expect.objectContaining({
        perioder: [expect.objectContaining({ begrunnelse: 'Dette er en vurdering' }), expect.anything()],
      }),
    ]);
  });

  it.each(['svar', 'feil'])('skal ignorere foreldet saldo%s etter at nyeste saldo er mottatt', async utfall => {
    const første = Promise.withResolvers<UttakStonadskontoer>();
    const andre = Promise.withResolvers<UttakStonadskontoer>();
    const oppdaterStønadskontoer = vi.fn().mockReturnValueOnce(første.promise).mockReturnValueOnce(andre.promise);
    const lagre = vi.fn().mockResolvedValue(undefined);

    render(
      <AksjonspunktDerValgtStønadskontoIkkeFinnes
        oppdaterStønadskontoer={oppdaterStønadskontoer}
        submitCallback={lagre}
      />,
    );

    await oppdaterManuellPeriode();
    await endrePeriodePåNytt();
    expect(oppdaterStønadskontoer).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();

    await fullførForespørsel(() => andre.resolve(stories.default.args.uttakStonadskontoer));
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeEnabled();

    await fullførForespørsel(() => {
      if (utfall === 'feil') {
        første.reject(new Error('Saldokallet feilet'));
      } else {
        første.resolve({
          ...stories.default.args.uttakStonadskontoer,
          stønadskonti: {
            ...stories.default.args.uttakStonadskontoer.stønadskonti,
            MØDREKVOTE: {
              ...stories.default.args.uttakStonadskontoer.stønadskonti.MØDREKVOTE,
              saldo: 30,
              gyldigForbruk: false,
            },
          },
        });
      }
    });

    expect(screen.getByText('7/0')).toBeInTheDocument();
    expect(screen.queryByText(/Kunne ikke oppdatere saldo/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));
    expect(lagre).toHaveBeenCalledWith(forventetInnsendingEtterNyVurdering);
  });

  it('skal vente på siste saldo selv om en eldre forespørsel er ferdig', async () => {
    const første = Promise.withResolvers<UttakStonadskontoer>();
    const andre = Promise.withResolvers<UttakStonadskontoer>();
    const oppdaterStønadskontoer = vi.fn().mockReturnValueOnce(første.promise).mockReturnValueOnce(andre.promise);
    const lagre = vi.fn();

    render(
      <AksjonspunktDerValgtStønadskontoIkkeFinnes
        oppdaterStønadskontoer={oppdaterStønadskontoer}
        submitCallback={lagre}
      />,
    );

    await oppdaterManuellPeriode();
    await endrePeriodePåNytt();
    await fullførForespørsel(() => første.resolve(stories.default.args.uttakStonadskontoer));

    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();
    expect(screen.getByText('Oppdaterer saldo. Vent før du bekrefter uttaket.')).toBeInTheDocument();
    expect(screen.queryByText('Disponible stønadsdager (u/d)')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));
    expect(lagre).not.toHaveBeenCalled();

    await fullførForespørsel(() => andre.resolve(stories.default.args.uttakStonadskontoer));
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeEnabled();
  });

  it('skal beholde periodene og kunne hente saldo på nytt etter feil', async () => {
    const første = Promise.withResolvers<UttakStonadskontoer>();
    const andre = Promise.withResolvers<UttakStonadskontoer>();
    const nyttForsøk = Promise.withResolvers<UttakStonadskontoer>();
    const oppdaterStønadskontoer = vi
      .fn()
      .mockReturnValueOnce(første.promise)
      .mockReturnValueOnce(andre.promise)
      .mockReturnValueOnce(nyttForsøk.promise);
    const lagre = vi.fn().mockResolvedValue(undefined);

    render(
      <AksjonspunktDerValgtStønadskontoIkkeFinnes
        oppdaterStønadskontoer={oppdaterStønadskontoer}
        submitCallback={lagre}
      />,
    );

    await oppdaterManuellPeriode();
    await endrePeriodePåNytt();
    await fullførForespørsel(() => andre.reject(new Error('Saldokallet feilet')));
    await fullførForespørsel(() => første.resolve(stories.default.args.uttakStonadskontoer));

    expect(screen.getByText(/Kunne ikke oppdatere saldo/)).toBeInTheDocument();
    expect(screen.queryByText('Disponible stønadsdager (u/d)')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));
    expect(lagre).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Prøv å oppdatere saldo på nytt' }));
    expect(oppdaterStønadskontoer).toHaveBeenCalledTimes(3);
    expect(oppdaterStønadskontoer.mock.calls[2]).toEqual(oppdaterStønadskontoer.mock.calls[1]);
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();
    await fullførForespørsel(() => nyttForsøk.resolve(stories.default.args.uttakStonadskontoer));

    expect(screen.queryByText(/Kunne ikke oppdatere saldo/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));
    expect(lagre).toHaveBeenCalledWith(forventetInnsendingEtterNyVurdering);
  });

  it('skal kunne bekrefte på nytt med samme perioder etter lagringsfeil', async () => {
    const førsteInnsending = Promise.withResolvers<void>();
    const nyInnsending = Promise.withResolvers<void>();
    const lagre = vi.fn().mockReturnValueOnce(førsteInnsending.promise).mockReturnValueOnce(nyInnsending.promise);

    render(<AksjonspunktDerValgtStønadskontoIkkeFinnes submitCallback={lagre} />);

    await oppdaterManuellPeriode();
    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));
    expect(screen.getByRole('button', { name: /Bekreft og fortsett/ })).toBeDisabled();
    await fullførForespørsel(() => førsteInnsending.reject(new Error('Lagringen feilet')));

    expect(screen.getByText(/Kunne ikke lagre uttaket/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));
    expect(lagre).toHaveBeenCalledTimes(2);
    expect(lagre.mock.calls[1]).toEqual(lagre.mock.calls[0]);
    expect(screen.queryByText(/Kunne ikke lagre uttaket/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bekreft og fortsett/ })).toBeDisabled();
    await fullførForespørsel(() => nyInnsending.resolve());
  });

  it('skal vise periode med gradering', async () => {
    const lagre = vi.fn();

    render(<PeriodeMedGraderingUtenAksjonspunkt submitCallback={lagre} />);

    expect(await screen.findByText('Uttak')).toBeInTheDocument();
    expect(screen.getByText('Disponible stønadsdager (u/d)')).toBeInTheDocument();
    expect(screen.getByText(/Sum permisjon:/)).toBeInTheDocument();
    expect(screen.getByText(/49/)).toBeInTheDocument();

    expect(screen.getByText('Før fødsel')).toBeInTheDocument();
    expect(screen.getByText('0/0')).toBeInTheDocument();

    expect(screen.getByText('Fellesperiode')).toBeInTheDocument();
    expect(screen.getByText('16/0')).toBeInTheDocument();

    expect(screen.getByText('Mødrekvote')).toBeInTheDocument();
    expect(screen.getByText('7/0')).toBeInTheDocument();

    expect(screen.getByText('Fedrekvote')).toBeInTheDocument();
    expect(screen.getByText('10/0')).toBeInTheDocument();

    expect(screen.queryByText('Aktivitet')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Før fødsel'));

    expect(await screen.findByText('Aktivitet')).toBeInTheDocument();
    expect(screen.getByText('BEDRIFT AS (910909088)')).toBeInTheDocument();
    expect(screen.getByText('Disponibelt')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Før fødsel'));

    expect(screen.queryByText('Detaljer for valgt periode')).not.toBeInTheDocument();

    // Trykk på første periode i tidslinja
    await userEvent.click(screen.getAllByRole('button')[3]!);

    expect(await screen.findByText('Detaljer for valgt periode')).toBeInTheDocument();
    expect(screen.getAllByText('Foreldrepenger før fødsel')).toHaveLength(2);
    expect(screen.getByText('11.10.2019 - 31.10.2019')).toBeInTheDocument();
    expect(screen.getByText('(3 uker)')).toBeInTheDocument();
    expect(screen.getByText('Mottatt dato:')).toBeInTheDocument();
    expect(screen.getByText('01.11.2019')).toBeInTheDocument();
    expect(screen.getByText(/§ 14-10: Innvilget foreldrepenger før fødsel/)).toBeInTheDocument();

    expect(screen.getByText('BEDRIFT AS (910909088)...-001')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('skal kunne velge perioder med neste-ikon', async () => {
    const lagre = vi.fn();

    render(<PeriodeMedGraderingUtenAksjonspunkt submitCallback={lagre} />);

    expect(await screen.findByText('Uttak')).toBeInTheDocument();

    // Trykk på første periode i tidslinja
    await userEvent.click(screen.getAllByRole('button')[3]!);

    expect(await screen.findByText('11.10.2019 - 31.10.2019')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Neste'));

    expect(await screen.findByText('01.11.2019 - 12.12.2019')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Neste'));

    expect(await screen.findByText('13.12.2019 - 23.01.2020')).toBeInTheDocument();
    expect(screen.getByText('Gradering av arbeidsforhold')).toBeInTheDocument();
    expect(screen.getByText('BEDRIFT AS (910909088)')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Neste'));

    expect(await screen.findByText('24.01.2020 - 13.02.2020')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Neste'));

    expect(await screen.findByText('14.02.2020 - 20.02.2020')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Forrige'));

    expect(await screen.findByText('24.01.2020 - 13.02.2020')).toBeInTheDocument();
  });

  it('skal validere at stønadskonto ikke er gyldig, endre og så bekrefte', async () => {
    const lagre = vi.fn();

    render(<AksjonspunktDerValgtStønadskontoIkkeFinnes submitCallback={lagre} />);

    expect(
      await screen.findByText('Alle aksjonspunkter skal vurderes manuelt. Kontakt søker ved behov.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ikke gyldig grunn for uttak av denne stønadskontoen. Vurder bruk av annen stønadskonto eller avslå perioden.',
      ),
    ).toBeInTheDocument();

    const inputFelter = screen.getAllByRole('textbox', { name: 'Utbetalingsgrad i prosent' });
    expect(inputFelter).toHaveLength(2);

    await userEvent.clear(inputFelter[0]!);
    await userEvent.type(inputFelter[0]!, '0');
    await userEvent.clear(inputFelter[1]!);
    await userEvent.type(inputFelter[1]!, '10');

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Oppfylt'));

    await userEvent.selectOptions(screen.getByLabelText('Årsak til innvilgelse'), '2002');

    await userEvent.click(screen.getByText('Oppdater'));

    expect(await screen.findByText('Stønadskonto Foreldrepenger er ikke tilgjengelig')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Suksess fra 20.10.2022 til 09.11.2022' }));

    expect(await screen.findByText('Detaljer for valgt periode')).toBeInTheDocument();

    const dropdowns = screen.getAllByLabelText('Stønadskontotype');
    expect(dropdowns).toHaveLength(2);

    await userEvent.selectOptions(dropdowns[0]!, 'MØDREKVOTE');
    await userEvent.selectOptions(dropdowns[1]!, 'FELLESPERIODE');

    await userEvent.selectOptions(screen.getByLabelText('Årsak til innvilgelse'), '2003');

    await userEvent.click(screen.getByText('Oppdater'));

    expect(screen.queryByText('Stønadskonto Foreldrepenger er ikke tilgjengelig')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Bekreft og fortsett').closest('button')).toBeEnabled());

    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, [
      {
        kode: '5071',
        perioder: [
          {
            aktiviteter: [
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c1',
                arbeidsgiverReferanse: '910909088',
                eksternArbeidsforholdId: 'ARB001-001',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'MØDREKVOTE',
                trekkdager: 14,
                trekkdagerDesimaler: 14,
                utbetalingsgrad: 0,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c2',
                arbeidsgiverReferanse: '994884174',
                eksternArbeidsforholdId: 'ARB001-002',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'FELLESPERIODE',
                trekkdager: 15,
                trekkdagerDesimaler: 15,
                utbetalingsgrad: 10,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
            ],
            begrunnelse: 'Dette er en vurdering',
            flerbarnsdager: false,
            fom: '2022-10-20',
            graderingAvslagÅrsak: '-',
            graderingInnvilget: false,
            gradertAktivitet: undefined,
            manuellBehandlingÅrsak: '5002',
            mottattDato: '2023-01-05',
            oppholdÅrsak: '-',
            periodeResultatType: 'INNVILGET',
            periodeResultatÅrsak: '2003',
            periodeType: 'FORELDREPENGER',
            samtidigUttak: false,
            samtidigUttaksprosent: undefined,
            tom: '2022-11-09',
            utsettelseType: '-',
          },
          {
            aktiviteter: [
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c2',
                arbeidsgiverReferanse: '994884174',
                eksternArbeidsforholdId: 'ARB001-002',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'MØDREKVOTE',
                trekkdager: 30,
                trekkdagerDesimaler: 30,
                utbetalingsgrad: 0,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
            ],
            begrunnelse: undefined,
            flerbarnsdager: false,
            fom: '2022-11-10',
            graderingAvslagÅrsak: '-',
            graderingInnvilget: false,
            gradertAktivitet: undefined,
            manuellBehandlingÅrsak: '-',

            oppholdÅrsak: '-',
            periodeResultatType: 'AVSLÅTT',
            periodeResultatÅrsak: '4103',
            periodeType: 'FORELDREPENGER',
            samtidigUttak: false,
            samtidigUttaksprosent: undefined,
            tom: '2022-12-21',
            utsettelseType: '-',
          },
        ],
      },
    ]);
  });

  it('skal ha aksjonspunkt og dele opp periode i to og så bekrefte', async () => {
    const lagre = vi.fn();

    render(<AksjonspunktDerValgtStønadskontoIkkeFinnes submitCallback={lagre} />);

    expect(
      await screen.findByText('Alle aksjonspunkter skal vurderes manuelt. Kontakt søker ved behov.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ikke gyldig grunn for uttak av denne stønadskontoen. Vurder bruk av annen stønadskonto eller avslå perioden.',
      ),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Del opp perioden'));

    expect(await screen.findByText('Angi t.o.m. dato for første periode')).toBeInTheDocument();

    const tom = screen.getByText('Angi t.o.m. dato for første periode');
    await userEvent.type(tom, '28.10.2022');
    fireEvent.blur(tom);

    await userEvent.click(screen.getByText('Ok'));

    expect(await screen.findByText('20.10.2022 - 28.10.2022')).toBeInTheDocument();

    const inputFelter = screen.getAllByRole('textbox', { name: 'Utbetalingsgrad i prosent' });
    expect(inputFelter).toHaveLength(2);

    await userEvent.clear(inputFelter[0]!);
    await userEvent.type(inputFelter[0]!, '0');
    await userEvent.clear(inputFelter[1]!);
    await userEvent.type(inputFelter[1]!, '0');

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Oppdater'));

    expect(await screen.findByText('29.10.2022 - 09.11.2022')).toBeInTheDocument();

    const inputFelter2 = screen.getAllByRole('textbox', { name: 'Utbetalingsgrad i prosent' });
    expect(inputFelter2).toHaveLength(2);

    await userEvent.clear(inputFelter2[0]!);
    await userEvent.type(inputFelter2[0]!, '0');
    await userEvent.clear(inputFelter2[1]!);
    await userEvent.type(inputFelter2[1]!, '0');

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering på periode 2');

    await userEvent.click(screen.getByText('Oppdater'));

    await userEvent.click(screen.getByRole('button', { name: 'Bekreft og fortsett' }));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, [
      {
        kode: '5071',
        perioder: [
          {
            aktiviteter: [
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c1',
                arbeidsgiverReferanse: '910909088',
                eksternArbeidsforholdId: 'ARB001-001',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'FORELDREPENGER',
                trekkdager: 7,
                trekkdagerDesimaler: 7,
                utbetalingsgrad: 0,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c2',
                arbeidsgiverReferanse: '994884174',
                eksternArbeidsforholdId: 'ARB001-002',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'FORELDREPENGER',
                trekkdager: 7,
                trekkdagerDesimaler: 7,
                utbetalingsgrad: 0,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
            ],
            begrunnelse: ' Dette er en vurdering',
            flerbarnsdager: false,
            fom: '2022-10-20',
            graderingAvslagÅrsak: '-',
            graderingInnvilget: false,
            gradertAktivitet: undefined,
            manuellBehandlingÅrsak: '5002',
            mottattDato: '2023-01-05',
            oppholdÅrsak: '-',
            periodeResultatType: 'AVSLÅTT',
            periodeResultatÅrsak: '4072',
            periodeType: 'FORELDREPENGER',
            samtidigUttak: false,
            samtidigUttaksprosent: undefined,
            tom: '2022-10-28',
            utsettelseType: '-',
          },
          {
            aktiviteter: [
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c1',
                arbeidsgiverReferanse: '910909088',
                eksternArbeidsforholdId: 'ARB001-001',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'FORELDREPENGER',
                trekkdager: 8,
                trekkdagerDesimaler: 8,
                utbetalingsgrad: 0,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c2',
                arbeidsgiverReferanse: '994884174',
                eksternArbeidsforholdId: 'ARB001-002',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'FORELDREPENGER',
                trekkdager: 8,
                trekkdagerDesimaler: 8,
                utbetalingsgrad: 0,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
            ],
            begrunnelse: ' Dette er en vurdering på periode 2',
            flerbarnsdager: false,
            fom: '2022-10-29',
            graderingAvslagÅrsak: '-',
            graderingInnvilget: false,
            gradertAktivitet: undefined,
            manuellBehandlingÅrsak: '5002',
            mottattDato: '2023-01-05',
            oppholdÅrsak: '-',
            periodeResultatType: 'AVSLÅTT',
            periodeResultatÅrsak: '4072',
            periodeType: 'FORELDREPENGER',
            samtidigUttak: false,
            samtidigUttaksprosent: undefined,
            tom: '2022-11-09',
            utsettelseType: '-',
          },
          {
            aktiviteter: [
              {
                arbeidsforholdId: 'de6cb16e-9520-418c-a438-aa781b0833c2',
                arbeidsgiverReferanse: '994884174',
                eksternArbeidsforholdId: 'ARB001-002',
                gradering: false,
                prosentArbeid: 0,
                stønadskontoType: 'MØDREKVOTE',
                trekkdager: 30,
                trekkdagerDesimaler: 30,
                utbetalingsgrad: 0,
                uttakArbeidType: 'ORDINÆRT_ARBEID',
              },
            ],
            begrunnelse: undefined,
            flerbarnsdager: false,
            fom: '2022-11-10',
            graderingAvslagÅrsak: '-',
            graderingInnvilget: false,
            gradertAktivitet: undefined,
            manuellBehandlingÅrsak: '-',
            mottattDato: undefined,
            oppholdÅrsak: '-',
            periodeResultatType: 'AVSLÅTT',
            periodeResultatÅrsak: '4103',
            periodeType: 'FORELDREPENGER',
            samtidigUttak: false,
            samtidigUttaksprosent: undefined,
            tom: '2022-12-21',
            utsettelseType: '-',
          },
        ],
      },
    ]);
  });

  it('skal vise feilmelding når det ikke er valgt et gyldig antall dager for mødrekvoten', async () => {
    render(<StønadskontoMedUgyldigForbruk />);

    expect(
      await screen.findByText('Alle aksjonspunkter skal vurderes manuelt. Kontakt søker ved behov.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ikke gyldig grunn for uttak av denne stønadskontoen. Vurder bruk av annen stønadskonto eller avslå perioden.',
      ),
    ).toBeInTheDocument();

    const inputFelter = screen.getAllByRole('textbox');
    expect(inputFelter).toHaveLength(4);

    await userEvent.type(inputFelter[2]!, '0');

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Oppdater'));

    expect(await screen.findByText('Antall dager valgt for Mødrekvote er ikke gyldig')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Bekreft og fortsett' })).toBeDisabled();
  });

  it('skal vise varsel når samlet utbetalingsgrad og andel i arbeid overskrider 100%', async () => {
    render(<VisAdvarselNårProsentIArbeidTotaltErMindreEnn100Prosent />);

    expect(
      await screen.findByText('Alle aksjonspunkter skal vurderes manuelt. Kontakt søker ved behov.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ikke gyldig grunn for uttak av denne stønadskontoen. Vurder bruk av annen stønadskonto eller avslå perioden.',
      ),
    ).toBeInTheDocument();

    const inputFelter = screen.getAllByRole('textbox');
    expect(inputFelter).toHaveLength(4);

    await userEvent.type(inputFelter[2]!, '0');

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');

    await userEvent.click(screen.getByText('Oppfylt'));

    expect(
      await screen.findByText(
        'Samlet utbetalingsgrad og andel i arbeid bør ikke overskride 100%. ' +
          'Søker har ikke 100% stilling, vurder om perioden kan utsettes.',
      ),
    ).toBeInTheDocument();
  });

  it('skal vise varsel når utbetalingsgrad og andel i arbeid overskrider 100%', async () => {
    render(<VisAdvarselNårUtbetalingsgradOgProsentArbeidOverstiger100Prosent />);

    expect(
      await screen.findByText('Alle aksjonspunkter skal vurderes manuelt. Kontakt søker ved behov.'),
    ).toBeInTheDocument();

    expect(screen.getByText('Samlet utbetalingsgrad og andel i arbeid bør ikke overskride 100%.')).toBeInTheDocument();

    const inputFelter = screen.getAllByRole('textbox');
    expect(inputFelter).toHaveLength(4);

    await userEvent.clear(inputFelter[2]!);
    await userEvent.type(inputFelter[2]!, '45');

    expect(
      screen.queryByText('Samlet utbetalingsgrad og andel i arbeid bør ikke overskride 100%.'),
    ).not.toBeInTheDocument();
  });

  it.each([
    { samtidigUttaksprosent: '50', utbetalingsgrad: '9', forventFeil: false },
    { samtidigUttaksprosent: '20', utbetalingsgrad: '100', forventFeil: true },
  ])(
    'skal sammenligne utbetalingsgrad $utbetalingsgrad med samtidig uttaksprosent $samtidigUttaksprosent som tall',
    async ({ samtidigUttaksprosent, utbetalingsgrad, forventFeil }) => {
      render(<AksjonspunktDerValgtStønadskontoIkkeFinnes />);

      await userEvent.click(screen.getByText('Oppfylt'));
      await userEvent.click(screen.getByLabelText('Samtidig uttak'));
      await userEvent.type(screen.getByLabelText('Uttak'), samtidigUttaksprosent);
      await settUtbetalingsgrader([utbetalingsgrad, utbetalingsgrad]);
      await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');
      await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));

      const feilmeldinger = screen.queryAllByText('Feltet kan ikke være høyere enn samtidig uttaksprosent');
      expect(feilmeldinger).toHaveLength(forventFeil ? 2 : 0);
    },
  );

  it('skal ta med desimaler fra andre aktiviteter når utbetalingsgrad må være høyere enn 0', async () => {
    render(<AksjonspunktDerValgtStønadskontoIkkeFinnes />);

    await userEvent.click(screen.getByText('Oppfylt'));
    await settUtbetalingsgrader(['0', '0,5']);
    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en vurdering');
    await userEvent.click(screen.getByRole('button', { name: 'Oppdater' }));

    expect(screen.queryByText('Feltet må være høyere enn 0')).not.toBeInTheDocument();
  });

  it('skal ikke vise valg av oppfylt eller ikke oppfylt for oppholdsperioder', async () => {
    render(<VisOppholdsperiode />);

    await userEvent.click(await screen.findByRole('button', { name: /fra 15.02.2021 til 05.05.2021/ }));

    expect(screen.getAllByText(/^\(?11 uker 3 dager\)?$/)).toHaveLength(1);
    expect(screen.getByLabelText('Vurdering')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Oppdater' })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Oppfylt' })).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Ikke oppfylt' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Årsak til innvilgelse')).toBeInTheDocument();
  });
});
