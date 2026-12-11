import { ISO_DATE_FORMAT } from '@navikt/ft-utils';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';

import * as stories from './ArbeidOgInntektFaktaIndex.stories';

const {
  InnhentInntektsmelding,
  InnhentInntektsmeldingDerEnIkkeHarInntekterFraAAregisteret,
  InnhentInntektsmeldingDerBehandlingErAvsluttet,
  AvklarManglendeArbeidsforhold,
  AvklarManglendeArbeidsforholdDerBehandlingErAvsluttet,
  IngenAksjonspunktMenTilbakehoppMuligForOverstyrer,
  AvklarManglendeOpplysningerDerAksjonspunktErBekreftetOgTilbakehoppMulig,
  SkalKunneLeggeTilNyttArbeidsforholdNårIngenArbeidsforholdEllerInntektsmeldingerFinnesOgEnHarReåpnetOgEnErOverstyrer,
  SkalIkkeKunneLeggeTilNyttArbeidsforholdNårIngenArbeidsforholdEllerInntektsmeldingerFinnesOgEnIkkeErOverstyrer,
  ArbeidsforholdErManueltLagtTilOgLagretOgReåpnet,
  ArbeidsforholdErOK,
  ArbeidsforholdErOKDerDetErToArbeidsforholdFraSammeVirksomhet,
  ArbeidsforholdMedSammeOrgNr,
  FlereArbeidsforholdOgInntekstemeldinger,
  ArbeidsforholdMedSammeOrgNrDerEnManglerInntektsmeldingMenIkkeDetAndre,
  FoerRegisterinnhenting,
  AutomatiskIgnorertInntektsmelding,
  EtterAtEtterspurtInntektsmeldingErKommet,
  InaktivtArbeidsforholdIkkebestiltInntektsmelding,
  InaktivtArbeidsforholdMedMottattInntektsmelding,
  PermisjonArbeidsforholdIkkebestiltInntektsmelding,
} = stories;

const frist = dayjs().add(28, 'days').format(ISO_DATE_FORMAT);

const scrollIntoViewMock = vi.fn();
HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

describe('ArbeidOgInntektFaktaIndex', () => {
  it('skal avklare arbeidsforhold som mangler inntektsmelding og så sette på vent', async () => {
    const settPåVent = vi.fn(() => Promise.resolve());
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(
      <InnhentInntektsmelding.Component settBehandlingPåVentCallback={settPåVent} lagreVurdering={lagreVurdering} />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.getByText('Skjæringstidspunkt for opptjening: 10.11.2021')).toBeInTheDocument();
    expect(screen.getByText('Innhent manglende inntektsmeldinger.')).toBeInTheDocument();
    expect(screen.queryByText('Ingen arbeidsforhold eller inntektsmeldinger registrert.')).not.toBeInTheDocument();

    expect(screen.getByText('Stillingsprosent')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Velferdspermisjon')).toBeInTheDocument();
    expect(screen.getByText('01.10.2022 - 01.12.2022')).toBeInTheDocument();
    expect(screen.getByText('Inntekter (fra A-ordningen)')).toBeInTheDocument();

    expect(screen.getByText('Lagre').closest('button')).toBeDisabled();
    expect(screen.queryByText('Bekreft og fortsett')).not.toBeInTheDocument();
    expect(screen.queryByText('Sett på vent')).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByText('Jeg tar kontakt med søker eller arbeidsgiver for å innhente inntektsmelding'),
    );

    await userEvent.type(screen.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909088',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingVersjon: 1,
      behandlingUuid: '1223-2323-2323-22332',
      internArbeidsforholdRef: 'bc9a409c-a15f-4416-856b-5b1ee42eb75c',
      vurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_INNTEKTSMELDING',
    });

    await userEvent.click(await screen.findByText('Sett på vent'));
    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(settPåVent).toHaveBeenCalledTimes(1));
    expect(settPåVent).toHaveBeenNthCalledWith(1, {
      frist,
      ventearsak: 'VENT_OPDT_INNTEKTSMELDING',
    });
  });

  it('skal avklare arbeidsforhold som mangler inntektsmelding og gå videre uten inntektsmelding', async () => {
    const bekrefteAksjonspunkt = vi.fn(() => Promise.resolve());
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<InnhentInntektsmelding.Component submitCallback={bekrefteAksjonspunkt} lagreVurdering={lagreVurdering} />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Gå videre uten inntektsmelding'));

    await userEvent.type(screen.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909088',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: 'bc9a409c-a15f-4416-856b-5b1ee42eb75c',
      vurdering: 'FORTSETT_UTEN_INNTEKTSMELDING',
    });

    await userEvent.click(await screen.findByText('Bekreft og fortsett'));

    await waitFor(() => expect(bekrefteAksjonspunkt).toHaveBeenCalledTimes(1));
    expect(bekrefteAksjonspunkt).toHaveBeenNthCalledWith(1, {
      kode: '5085',
    });
  });

  it('skal vise at ingen inntektet er registrert på bruker i A-ordningen', async () => {
    render(<InnhentInntektsmeldingDerEnIkkeHarInntekterFraAAregisteret.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.getByText('Ingen inntekt registrert på bruker i A-ordningen siste seks mnd.')).toBeInTheDocument();
    expect(screen.getByText('Inntekter (fra A-ordningen)')).toBeInTheDocument();
  });

  it('skal vise at inntektsmelding er innhentet og behandling er avsluttet', async () => {
    render(<InnhentInntektsmeldingDerBehandlingErAvsluttet.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));
    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();

    expect(screen.getByLabelText(/Må inntektsmelding innhentes?/)).toHaveAttribute('aria-readonly', 'true');
    expect(
      screen.getByLabelText('Jeg tar kontakt med søker eller arbeidsgiver for å innhente inntektsmelding'),
    ).toBeChecked();
    expect(screen.getByText('Vil innehente inntektsmelding fordi...')).toBeInTheDocument();
  });

  it('skal avklare manglende arbeidsforhold og så kontakte arbeidsgiver angående inntektsmeldingen', async () => {
    const settPåVent = vi.fn(() => Promise.resolve());
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(
      <AvklarManglendeArbeidsforhold.Component
        settBehandlingPåVentCallback={settPåVent}
        lagreVurdering={lagreVurdering}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.getByText('Skjæringstidspunkt for opptjening: 10.11.2021')).toBeInTheDocument();
    expect(screen.getByText('Avklar manglende opplysninger.')).toBeInTheDocument();

    expect(screen.getAllByText('Inntektsmelding')).toHaveLength(3);
    expect(screen.getByText('30 000')).toBeInTheDocument();
    expect(screen.getByText('Refusjon')).toBeInTheDocument();
    expect(screen.getByText('Nei')).toBeInTheDocument();
    expect(screen.getByText('Kontaktinfo')).toBeInTheDocument();
    expect(screen.getByText('Corpolarsen')).toBeInTheDocument();
    expect(screen.getByText('Tlf. 41925090')).toBeInTheDocument();
    expect(
      screen.getByText('Inntektsmelding er mottatt, men arbeidsforholdet er ikke registrert i A-ordningen'),
    ).toBeInTheDocument();

    expect(screen.getByText('Lagre').closest('button')).toBeDisabled();
    expect(screen.queryByText('Bekreft og fortsett')).not.toBeInTheDocument();
    expect(screen.queryByText('Sett på vent')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Jeg kontakter arbeidsgiver'));

    await userEvent.type(screen.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909088',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
      vurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_ARBEIDSFORHOLD',
    });

    await userEvent.click(await screen.findByText('Sett på vent'));
    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(settPåVent).toHaveBeenCalledTimes(1));
    expect(settPåVent).toHaveBeenNthCalledWith(1, {
      frist,
      ventearsak: 'VENT_OPDT_INNTEKTSMELDING',
    });
  });

  it('skal avklare manglende arbeidsforhold og sende arbeidsgiver en melding på Min side - arbeidsgiver', async () => {
    const bekrefteAksjonspunkt = vi.fn(() => Promise.resolve());
    const lagreVurdering = vi.fn(() => Promise.resolve());
    const settPåVent = vi.fn(() => Promise.resolve());

    render(
      <InnhentInntektsmelding.Component
        submitCallback={bekrefteAksjonspunkt}
        lagreVurdering={lagreVurdering}
        settBehandlingPåVentCallback={settPåVent}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Send påminnelse via Min side - arbeidsgiver på nav.no'));

    await userEvent.type(screen.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909088',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: 'bc9a409c-a15f-4416-856b-5b1ee42eb75c',
      vurdering: 'MELDING_TIL_ARBEIDSGIVER_NAV_NO',
    });
  });

  it('skal beholde skjemaet dirty når lagring av manglende arbeidsforhold feiler', async () => {
    const lagreVurdering = vi.fn(() => {
      const promise = Promise.reject(new Error('Lagring feilet'));
      void promise.catch(() => {});
      return promise;
    });

    render(<AvklarManglendeArbeidsforhold.Component lagreVurdering={lagreVurdering} />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Jeg kontakter arbeidsgiver'));
    await userEvent.type(screen.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    const lagreKnapp = screen.getByText('Lagre').closest('button');
    expect(lagreKnapp).toBeEnabled();

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(lagreKnapp).toBeEnabled());

    expect(screen.getByLabelText('Jeg kontakter arbeidsgiver')).toBeChecked();
    expect(screen.getByLabelText('Begrunn valget')).toHaveValue('Dette er en begrunnelse');
    expect(screen.queryByText('Sett på vent')).not.toBeInTheDocument();
  });

  it('skal avklare manglende arbeidsforhold og så se bort fra inntektsmelding', async () => {
    const bekrefteAksjonspunkt = vi.fn(() => Promise.resolve());
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(
      <AvklarManglendeArbeidsforhold.Component submitCallback={bekrefteAksjonspunkt} lagreVurdering={lagreVurdering} />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Se bort fra inntektsmeldingen'));

    await userEvent.type(screen.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909088',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
      vurdering: 'IKKE_OPPRETT_BASERT_PÅ_INNTEKTSMELDING',
    });

    await userEvent.click(await screen.findByText('Bekreft og fortsett'));

    await waitFor(() => expect(bekrefteAksjonspunkt).toHaveBeenCalledTimes(1));
    expect(bekrefteAksjonspunkt).toHaveBeenNthCalledWith(1, {
      kode: '5085',
    });
  });

  it('skal avklare manglende arbeidsforhold og så opprette arbeidsforhold', async () => {
    const bekrefteAksjonspunkt = vi.fn(() => Promise.resolve());
    const registrerArbeidsforhold = vi.fn(() => Promise.resolve());

    render(
      <AvklarManglendeArbeidsforhold.Component
        submitCallback={bekrefteAksjonspunkt}
        registrerArbeidsforhold={registrerArbeidsforhold}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Opprett arbeidsforhold basert på inntektsmeldingen'));

    const periodeFra = screen.getByText('Periode fra');
    await userEvent.type(periodeFra, '01.02.2020');
    fireEvent.blur(periodeFra);

    const periodeTil = screen.getByText('Periode til');
    await userEvent.type(periodeTil, '01.02.2022');
    fireEvent.blur(periodeTil);

    await userEvent.type(screen.getByLabelText('Stillingsprosent'), '100');
    await userEvent.type(screen.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(registrerArbeidsforhold).toHaveBeenCalledTimes(1));
    expect(registrerArbeidsforhold).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909088',
      arbeidsgiverNavn: 'BEDRIFT AS',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: '8ff2c608-6bab-4f83-9732-d26f8c89aa84',
      fom: '2020-02-01',
      stillingsprosent: 100,
      tom: '2022-02-01',
      vurdering: 'OPPRETT_BASERT_PÅ_INNTEKTSMELDING',
    });

    await userEvent.click(await screen.findByText('Bekreft og fortsett'));

    await waitFor(() => expect(bekrefteAksjonspunkt).toHaveBeenCalledTimes(1));
    expect(bekrefteAksjonspunkt).toHaveBeenNthCalledWith(1, {
      kode: '5085',
    });
  });

  it('skal vise at arbeidsforhold er manuelt opprettet og at behandling er avsluttet', async () => {
    render(<AvklarManglendeArbeidsforholdDerBehandlingErAvsluttet.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));
    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();

    expect(screen.getByLabelText(/Skal vi bruke denne inntektsmeldingen?/)).toHaveAttribute('aria-readonly', 'true');
    expect(screen.getByLabelText('Opprett arbeidsforhold basert på inntektsmeldingen')).toBeChecked();
    expect(screen.getByText('Jeg opprettet arbeidsforhold fordi...')).toBeInTheDocument();
  });

  it('skal kunne åpne for ny vurdering når aksjonspunkt er løst men behandling er åpen', async () => {
    const åpneForNyVurdering = vi.fn(() => Promise.resolve());

    render(
      <AvklarManglendeOpplysningerDerAksjonspunktErBekreftetOgTilbakehoppMulig.Component
        åpneForNyVurdering={åpneForNyVurdering}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ved å bruke "Åpne for ny vurdering" kan du endre valg som er ' +
          'gjort i dette panelet. Det som er gjort senere i saken, må gjøres på ny.',
      ),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByText('Åpne for ny vurdering'));

    await waitFor(() => expect(åpneForNyVurdering).toHaveBeenCalledTimes(1));
  });

  it('skal kunne åpne for ny revurdering når en ikke har hatt aksjonspunkter men er overstyrer', async () => {
    const åpneForNyVurdering = vi.fn(() => Promise.resolve());

    render(<IngenAksjonspunktMenTilbakehoppMuligForOverstyrer.Component åpneForNyVurdering={åpneForNyVurdering} />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ved å bruke "Åpne for ny vurdering" kan du endre valg som er ' +
          'gjort i dette panelet. Det som er gjort senere i saken, må gjøres på ny.',
      ),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));
    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();

    expect(screen.queryByRole('radio', { hidden: true })).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Åpne for ny vurdering'));

    await waitFor(() => expect(åpneForNyVurdering).toHaveBeenCalledTimes(1));
  });

  it('skal legge til nytt arbeidsforhold (Har overstyringsrettighet)', async () => {
    const bekrefteAksjonspunkt = vi.fn(() => Promise.resolve());
    const registrerArbeidsforhold = vi.fn(() => Promise.resolve());

    render(
      <SkalKunneLeggeTilNyttArbeidsforholdNårIngenArbeidsforholdEllerInntektsmeldingerFinnesOgEnHarReåpnetOgEnErOverstyrer.Component
        submitCallback={bekrefteAksjonspunkt}
        registrerArbeidsforhold={registrerArbeidsforhold}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ingen arbeidsforhold eller inntektsmeldinger registrert på bruker. Det er kun unntaksvis at det skal ' +
          'opprettes manuelle arbeidsforhold. Det kan være i saker søker er ambassadepersonell, utenlandske ' +
          'ansatte eller fisker. Hvis det er andre arbeidsforhold må du kontakte arbeidsgiver eller søker for riktig registrering i Aa-reg.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText('Legg til arbeidsforhold')).not.toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Overstyr'));

    await userEvent.click(screen.getByText('Legg til arbeidsforhold'));

    await userEvent.type(screen.getByLabelText('Navn på arbeidsgiver'), 'Telenor');

    const periodeFra = screen.getByText('Periode fra');
    await userEvent.type(periodeFra, '01.02.2020');
    fireEvent.blur(periodeFra);

    const periodeTil = screen.getByText('Periode til');
    await userEvent.type(periodeTil, '01.02.2022');
    fireEvent.blur(periodeTil);

    await userEvent.type(screen.getByLabelText('Stillingsprosent'), '100');
    await userEvent.type(screen.getByLabelText('Begrunn endringene'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(registrerArbeidsforhold).toHaveBeenCalledTimes(1));
    expect(registrerArbeidsforhold).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '342352362',
      arbeidsgiverNavn: 'Telenor',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      fom: '2020-02-01',
      stillingsprosent: 100,
      tom: '2022-02-01',
      vurdering: 'MANUELT_OPPRETTET_AV_SAKSBEHANDLER',
    });

    await userEvent.click(await screen.findByText('Bekreft og fortsett'));

    await waitFor(() => expect(bekrefteAksjonspunkt).toHaveBeenCalledTimes(1));
    expect(bekrefteAksjonspunkt).toHaveBeenNthCalledWith(1, {
      kode: '5085',
    });
  });

  it('skal ikke kunne legge til nytt arbeidsforhold når en ikke har overstyringsrettighet', async () => {
    render(
      <SkalIkkeKunneLeggeTilNyttArbeidsforholdNårIngenArbeidsforholdEllerInntektsmeldingerFinnesOgEnIkkeErOverstyrer.Component />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.getByText('Ingen arbeidsforhold eller inntektsmeldinger registrert.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        'Ingen arbeidsforhold eller inntektsmeldinger registrert på bruker. Vurder om det er dokumentert andre arbeidsforhold. ' +
          'Arbeidsforholdet må kun opprettes dersom...',
      ),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Legg til arbeidsforhold')).not.toBeInTheDocument();
    expect(screen.queryByText('Overstyr')).not.toBeInTheDocument();
  });

  it('skal slette manuelt lagt til arbeidsforhold (Har overstyringsrettighet)', async () => {
    const bekrefteAksjonspunkt = vi.fn(() => Promise.resolve());
    const registrerArbeidsforhold = vi.fn(() => Promise.resolve());

    render(
      <ArbeidsforholdErManueltLagtTilOgLagretOgReåpnet.Component
        submitCallback={bekrefteAksjonspunkt}
        registrerArbeidsforhold={registrerArbeidsforhold}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(
      screen.queryByText(
        'Ingen arbeidsforhold eller inntektsmeldinger registrert på bruker. Vurder om det er dokumentert andre arbeidsforhold. ' +
          'Arbeidsforholdet må kun opprettes dersom...',
      ),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Overstyr'));

    expect(await screen.findByText('Slett')).toBeInTheDocument();
    expect(screen.queryByText('Legg til arbeidsforhold')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Slett'));

    await userEvent.click(screen.getAllByText('Avbryt')[1]!);

    await userEvent.click(screen.getByText('Slett'));

    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(registrerArbeidsforhold).toHaveBeenCalledTimes(1));
    expect(registrerArbeidsforhold).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '342352362',
      arbeidsgiverNavn: 'Lagt til av saksbehandler',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      fom: '2019-12-06',
      stillingsprosent: 100,
      tom: '2022-12-31',
      vurdering: 'FJERN_FRA_BEHANDLINGEN',
    });

    expect(screen.getByText('Legg til arbeidsforhold')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(bekrefteAksjonspunkt).toHaveBeenCalledTimes(1));
    expect(bekrefteAksjonspunkt).toHaveBeenNthCalledWith(1, {
      kode: '5085',
    });
  });

  it('skal vise arbeidsforhold som er komplett', async () => {
    render(<ArbeidsforholdErOK.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.getByTitle('Arbeidsforhold er OK')).toBeInTheDocument();
    expect(screen.queryByAltText('Åpent aksjonspunkt')).not.toBeInTheDocument();
    expect(screen.queryByAltText('Vis mindre')).not.toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();

    expect(screen.getByText('Stillingsprosent')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Velferdspermisjon')).toBeInTheDocument();
    expect(screen.getByText('01.10.2022 - 01.12.2022')).toBeInTheDocument();
    expect(screen.getAllByText('Inntektsmelding')).toHaveLength(2);
    expect(screen.getByText('30 000')).toBeInTheDocument();
    expect(screen.getByText('Refusjon')).toBeInTheDocument();
    expect(screen.getByText('Ja')).toBeInTheDocument();
    expect(screen.getByText('Refusjonsbeløp')).toBeInTheDocument();
    expect(screen.getByText('20 000')).toBeInTheDocument();
    expect(screen.getByText('Kontaktinfo')).toBeInTheDocument();
    expect(screen.getByText('Corpolarsen')).toBeInTheDocument();
    expect(screen.getByText('Tlf. 41925090')).toBeInTheDocument();
  });

  it('skal vise to arbeidsforhold fra samme virksomhet som er komplette', async () => {
    render(<ArbeidsforholdErOKDerDetErToArbeidsforholdFraSammeVirksomhet.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.getByTitle('Arbeidsforhold er OK')).toBeInTheDocument();
    expect(screen.queryByAltText('Åpent aksjonspunkt')).not.toBeInTheDocument();
    expect(screen.queryByAltText('Vis mindre')).not.toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();

    expect(screen.getAllByText('ID')).toHaveLength(2);
    expect(screen.getByText('ARB001-001')).toBeInTheDocument();
    expect(screen.getByText('ARB001-002')).toBeInTheDocument();
    expect(screen.getAllByText('Periode')).toHaveLength(3);
    expect(screen.getAllByText('06.12.2019 -')).toHaveLength(2);
    expect(screen.getByText('01.12.2021 -')).toBeInTheDocument();
    expect(screen.getAllByText('Stillingsprosent')).toHaveLength(2);
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();

    expect(screen.getAllByText('Inntektsmelding mottatt')).toHaveLength(2);
    expect(screen.queryByText('30 000')).not.toBeInTheDocument();

    await userEvent.click(screen.getAllByText('Vis mer')[0]!);

    expect(await screen.findAllByText('Inntektsmelding')).toHaveLength(2);
    expect(screen.getByText('30 000')).toBeInTheDocument();
    expect(screen.getByText('Refusjon')).toBeInTheDocument();
    expect(screen.getByText('Ja')).toBeInTheDocument();
    expect(screen.getByText('Refusjonsbeløp')).toBeInTheDocument();
    expect(screen.getByText('20 000')).toBeInTheDocument();
    expect(screen.getByText('Kontaktinfo')).toBeInTheDocument();

    await userEvent.click(screen.getAllByText('Vis mindre')[0]!);

    expect(await screen.findAllByText('Vis mer')).toHaveLength(2);
  });

  it('skal ha aksjonspunkt og vise flere arbeidsforhold i tabell', async () => {
    const settPåVent = vi.fn(() => Promise.resolve());
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(
      <FlereArbeidsforholdOgInntekstemeldinger.Component
        settBehandlingPåVentCallback={settPåVent}
        lagreVurdering={lagreVurdering}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(
      screen.getByText('Jeg tar kontakt med søker eller arbeidsgiver for å innhente inntektsmelding'),
    );

    await userEvent.type(screen.getAllByLabelText('Begrunn valget')[0]!, 'Dette er en begrunnelse');

    await userEvent.click(screen.getAllByText('Lagre')[0]!);

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909090',
      begrunnelse: 'Dette er en begrunnelse',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: 'bc9a409c-a15f-4416-856b-5b1ee42eb75d',
      vurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_INNTEKTSMELDING',
    });

    await userEvent.click(screen.getByText('Jeg kontakter arbeidsgiver'));

    await userEvent.type(screen.getAllByLabelText('Begrunn valget')[1]!, 'Dette er begrunnelse nr 2');

    await userEvent.click(screen.getAllByText('Lagre')[1]!);

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(2));
    expect(lagreVurdering).toHaveBeenNthCalledWith(2, {
      arbeidsgiverIdent: '910909092',
      begrunnelse: 'Dette er begrunnelse nr 2',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: undefined,
      vurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_ARBEIDSFORHOLD',
    });

    await userEvent.click(await screen.findByText('Sett på vent'));
    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(settPåVent).toHaveBeenCalledTimes(1));
    expect(settPåVent).toHaveBeenNthCalledWith(1, {
      frist,
      ventearsak: 'VENT_OPDT_INNTEKTSMELDING',
    });
  });

  it('skal skjule sett på vent så lenge en rad har ulagrede endringer selv om en annen rad avbrytes', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<FlereArbeidsforholdOgInntekstemeldinger.Component lagreVurdering={lagreVurdering} />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    await userEvent.click(
      screen.getByText('Jeg tar kontakt med søker eller arbeidsgiver for å innhente inntektsmelding'),
    );
    await userEvent.type(screen.getAllByLabelText('Begrunn valget')[0]!, 'Dette er en begrunnelse');
    await userEvent.click(screen.getAllByText('Lagre')[0]!);
    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));

    await userEvent.click(screen.getByText('Jeg kontakter arbeidsgiver'));
    await userEvent.type(screen.getAllByLabelText('Begrunn valget')[1]!, 'Dette er begrunnelse nr 2');
    await userEvent.click(screen.getAllByText('Lagre')[1]!);
    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(2));

    expect(await screen.findByText('Sett på vent')).toBeInTheDocument();

    await userEvent.click(within(screen.getByText(/Autoservice AS/).closest('tr')!).getByText('Vis mer'));
    await userEvent.type(screen.getAllByLabelText('Begrunn valget')[0]!, ' endret');
    await waitFor(() => expect(screen.queryByText('Sett på vent')).not.toBeInTheDocument());

    await userEvent.click(within(screen.getByText(/DNB/).closest('tr')!).getByText('Vis mer'));
    await userEvent.type(screen.getAllByLabelText('Begrunn valget')[1]!, ' endret');
    await userEvent.click(screen.getAllByText('Avbryt')[1]!);

    expect(screen.getAllByLabelText('Begrunn valget')[1]).toHaveValue('Dette er begrunnelse nr 2');
    expect(screen.queryByText('Sett på vent')).not.toBeInTheDocument();
  });

  it('skal bare oppdatere raden som matcher internArbeidsforholdId ved lagring av manglende arbeidsforhold', async () => {
    const registrerArbeidsforhold = vi.fn(() => Promise.resolve());

    render(<ArbeidsforholdMedSammeOrgNr.Component registrerArbeidsforhold={registrerArbeidsforhold} />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    // Autoservice AS har to inntektsmeldinger utan tilhøyrande arbeidsforhold (same arbeidsgjevar-ident).
    // Opne begge radene slik at kvar sin ManglendeArbeidsforholdForm-instans blir rendra.
    const table = document.querySelector('table')!;
    const rader = Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody > tr:not(.aksel-table__expanded-row)'));
    await userEvent.click(within(rader[1]!).getByText('Vis mer'));

    expect(screen.getAllByTitle('Åpent aksjonspunkt')).toHaveLength(3);

    // Vel "Opprett arbeidsforhold basert på inntektsmeldingen" for berre den FØRSTE av dei to Autoservice-radene.
    await userEvent.click(screen.getAllByText('Opprett arbeidsforhold basert på inntektsmeldingen')[0]!);

    const skjema = within(screen.getByLabelText('Stillingsprosent').closest('form')!);

    const periodeFra = skjema.getByText('Periode fra');
    await userEvent.type(periodeFra, '01.02.2020');
    fireEvent.blur(periodeFra);

    const periodeTil = skjema.getByText('Periode til');
    await userEvent.type(periodeTil, '01.02.2022');
    fireEvent.blur(periodeTil);

    await userEvent.type(skjema.getByLabelText('Stillingsprosent'), '100');
    await userEvent.type(skjema.getByLabelText('Begrunn valget'), 'Dette er en begrunnelse');

    await userEvent.click(skjema.getByText('Lagre'));

    await waitFor(() => expect(registrerArbeidsforhold).toHaveBeenCalledTimes(1));
    expect(registrerArbeidsforhold).toHaveBeenCalledWith(
      expect.objectContaining({ internArbeidsforholdRef: '8ff2c608-6bab-4f83-9732-d26f8cwds' }),
    );
    // Berre den redigerte rada skal ha blitt oppdatert - den andre inntektsmeldinga med same
    // arbeidsgjevar-ident skal framleis vise ope aksjonspunkt.
    expect(screen.getAllByTitle('Åpent aksjonspunkt')).toHaveLength(2);
  });

  it('skal vise to arbeidsforhold fra samme virksomhet der kun ett har fått inntektsmelding', async () => {
    const settPåVent = vi.fn(() => Promise.resolve());
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(
      <ArbeidsforholdMedSammeOrgNrDerEnManglerInntektsmeldingMenIkkeDetAndre.Component
        settBehandlingPåVentCallback={settPåVent}
        lagreVurdering={lagreVurdering}
      />,
    );

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    expect(screen.getByText('Ikke mottatt')).toBeInTheDocument();

    expect(screen.getAllByText('ID')).toHaveLength(2);
    expect(screen.getByText('93745463826748464534527202413273848373563636353542...')).toBeInTheDocument();
    expect(screen.getByText('2433453225')).toBeInTheDocument();
    expect(screen.getAllByText('Periode')).toHaveLength(3);
    expect(screen.getAllByText('06.06.2019 - 31.12.2021')).toHaveLength(3);
    expect(screen.getAllByText('Stillingsprosent')).toHaveLength(2);
    expect(screen.getAllByText('80%')).toHaveLength(2);
    expect(screen.getByText('Velferdspermisjon')).toBeInTheDocument();
    expect(screen.getByText('01.10.2022 - 01.12.2022')).toBeInTheDocument();
    expect(screen.getByText('Permittering')).toBeInTheDocument();
    expect(screen.getByText('01.10.2022 -')).toBeInTheDocument();

    expect(screen.getByText('Ikke mottatt inntektsmelding')).toBeInTheDocument();
    expect(screen.getByText('Inntektsmelding mottatt')).toBeInTheDocument();

    expect(screen.getByText('Inntekter totalt fra virksomheten (fra A-ordningen)')).toBeInTheDocument();

    await userEvent.click(
      screen.getByText('Jeg tar kontakt med søker eller arbeidsgiver for å innhente inntektsmelding'),
    );

    await userEvent.type(screen.getByLabelText('Kommentar'), 'Dette er en kommentar');

    await userEvent.click(screen.getByText('Lagre'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      arbeidsgiverIdent: '910909088',
      begrunnelse: 'Dette er en kommentar',
      behandlingUuid: '1223-2323-2323-22332',
      behandlingVersjon: 1,
      internArbeidsforholdRef: undefined,
      vurdering: 'KONTAKT_ARBEIDSGIVER_VED_MANGLENDE_INNTEKTSMELDING',
    });

    await userEvent.click(await screen.findByText('Sett på vent'));
    await userEvent.click(screen.getByText('OK'));

    await waitFor(() => expect(settPåVent).toHaveBeenCalledTimes(1));
    expect(settPåVent).toHaveBeenNthCalledWith(1, {
      frist,
      ventearsak: 'VENT_OPDT_INNTEKTSMELDING',
    });
  });

  it('skal inntektsmelding før registerinnhenting', async () => {
    render(<FoerRegisterinnhenting.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    expect(screen.getByTitle('Arbeidsforhold er OK')).toBeInTheDocument();
    expect(screen.queryByAltText('Åpent aksjonspunkt')).not.toBeInTheDocument();

    expect(screen.getByTitle('Vis mer')).toBeInTheDocument();
  });

  it('skal automatisk ignorere at inntektsmelding mangler', async () => {
    render(<AutomatiskIgnorertInntektsmelding.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    expect(screen.getByTitle('Arbeidsforhold er OK')).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));
    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();

    expect(screen.getByText('Stillingsprosent')).toBeInTheDocument();
    expect(screen.getByText('20%')).toBeInTheDocument();
    expect(screen.getByText('Ingen inntekt registrert på bruker i A-ordningen siste seks mnd.')).toBeInTheDocument();
  });

  it('skal ha mottatt etterspurt innnteksmelding og kan da gå videre', async () => {
    render(<EtterAtEtterspurtInntektsmeldingErKommet.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();

    expect(screen.getByText('Innhent manglende inntektsmeldinger.')).toBeInTheDocument();
    expect(screen.getAllByTitle('Arbeidsforhold er OK')).toHaveLength(2);

    expect(screen.getByText('Bekreft og fortsett')).toBeInTheDocument();
  });

  it('skal vise forklaring for inaktivt arbeidsforhold der inntektsmelding ikke er bestilt', async () => {
    render(<InaktivtArbeidsforholdIkkebestiltInntektsmelding.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.queryByAltText('Åpent aksjonspunkt')).not.toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Ikke bestilt' })).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();
    expect(screen.getByText('Arbeidsforhold uten inntekt')).toBeInTheDocument();
    expect(
      screen.getByText('Ingen inntektsmelding bestilt – ingen registrert inntekt de siste 4 månedene.'),
    ).toBeInTheDocument();
  });

  it('skal vise Ikke bestilt i parentes når mottattdato vises', async () => {
    render(<InaktivtArbeidsforholdMedMottattInntektsmelding.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '22.10.2026 (Ikke bestilt)' })).toBeInTheDocument();
  });

  it('skal vise forklaring for permisjonsarbeidsforhold der inntektsmelding ikke er bestilt', async () => {
    render(<PermisjonArbeidsforholdIkkebestiltInntektsmelding.Component />);

    expect(await screen.findByText('Fakta om arbeid og inntekt')).toBeInTheDocument();
    expect(screen.queryByAltText('Åpent aksjonspunkt')).not.toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Ikke bestilt' })).toBeInTheDocument();

    await userEvent.click(screen.getByTitle('Vis mer'));

    expect(await screen.findByTitle('Vis mindre')).toBeInTheDocument();
    expect(screen.getByText('Arbeidsforhold med permisjon')).toBeInTheDocument();
    expect(screen.getByText('Ingen inntektsmelding bestilt - på grunn av registrert permisjon.')).toBeInTheDocument();
  });
});
