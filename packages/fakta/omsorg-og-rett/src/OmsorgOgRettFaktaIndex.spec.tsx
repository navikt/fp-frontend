import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect } from 'vitest';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { lagAksjonspunkt } from '@navikt/fp-storybook-utils';
import type { OmsorgOgRett } from '@navikt/fp-types';
import { notEmpty } from '@navikt/fp-utils';

import * as stories from './OmsorgOgRettFaktaIndex.stories';

const {
  HarAksjonspunktForAvklarAleneomsorg,
  HarAksjonspunktForAvklarAleneomsorgMedFlereBarn,
  HarAksjonspunktForAvklarAnnenForelderRett,
  AvklarAnnenForelderRettBareFarRett,
  RevurderingManuell,
  KanRedigereRettighetstype,
} = stories;

describe('OmsorgOgRettFaktaIndex', () => {
  it('skal vise svar rett under spørsmålene i søknadsopplysningene, uten tabell', async () => {
    render(<HarAksjonspunktForAvklarAleneomsorg.Component />);

    const kort = await screen.findByRole('region', { name: 'Opplysninger fra søknad' });
    const søknadsopplysninger = within(kort);
    const overskrift = søknadsopplysninger.getByRole('heading', { name: 'Opplysninger fra søknad' });
    expect(kort).toHaveAttribute('aria-labelledby', overskrift.id);

    const spørsmål = søknadsopplysninger.getByText('Har søker aleneomsorg for barnet?');
    expect(spørsmål.nextElementSibling).toHaveTextContent(/^Ja$/);
    expect(søknadsopplysninger.queryByRole('table')).not.toBeInTheDocument();
  });

  it('skal vise annen parts ytelser i et kort som kan lukkes', async () => {
    render(<HarAksjonspunktForAvklarAnnenForelderRett.Component />);

    const ytelser = within(await screen.findByRole('region', { name: 'Annen parts ytelser' }));
    const spørsmål = ytelser.getByText('Er annen part innvilget foreldrepenger?');
    expect(spørsmål.nextElementSibling).toHaveTextContent(/^Nei$/);
    expect(ytelser.queryByText('Har annen part uføretrygd? (hentet fra pesys)')).not.toBeInTheDocument();

    await userEvent.click(ytelser.getByRole('button', { expanded: true }));
    expect(ytelser.getByRole('button', { expanded: false })).toBeInTheDocument();
  });

  it('skal velge å ha aleneomsorg for barnet', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<HarAksjonspunktForAvklarAleneomsorg.Component submitCallback={lagreVurdering} />);

    expect(screen.queryByText('Rettighetstype')).not.toBeInTheDocument();
    expect(await screen.findByText('Vurder om søker har aleneomsorg for barnet.')).toBeInTheDocument();

    expect(screen.getByText('Barnet, Tutta Utvikler')).toBeInTheDocument();

    expect(screen.getByText('Søker, Espen Utvikler')).toBeInTheDocument();
    expect(screen.getByText('Den andre forelderen, Petra Utvikler')).toBeInTheDocument();

    expect(screen.getAllByText('Veigata 1, 0203 Bobygda')).toHaveLength(3);
    expect(screen.getAllByText('Industrigata 2B, 4123 Bobygda')).toHaveLength(2);

    expect(screen.getByText('Bekreft og fortsett').closest('button')).toBeDisabled();

    expect(screen.getByText('Søker har oppgitt å ha aleneomsorg for barnet')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Søker har aleneomsorg for barnet'));

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      kode: '5060',
      begrunnelse: 'Dette er en begrunnelse',
      aleneomsorg: true,
      annenforelderHarRett: undefined,
      annenforelderMottarUføretrygd: undefined,
    });
  });

  it('skal velge å ikke ha aleneomsorg for barnet', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<HarAksjonspunktForAvklarAleneomsorg.Component submitCallback={lagreVurdering} />);

    expect(screen.queryByText('Rettighetstype')).not.toBeInTheDocument();

    expect(await screen.findByText('Vurder om søker har aleneomsorg for barnet.')).toBeInTheDocument();

    expect(screen.getByText('Søker har oppgitt å ha aleneomsorg for barnet')).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText('Søker har ikke aleneomsorg for barnet'));

    expect(screen.getAllByText('Har annen forelder rett til foreldrepenger i Norge?')).toHaveLength(1);
    const jaElements = screen.getAllByText('Ja');
    await userEvent.click(jaElements.at(-1)!);

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      kode: '5060',
      begrunnelse: 'Dette er en begrunnelse',
      aleneomsorg: false,
      annenforelderHarRett: true,
      annenforelderMottarUføretrygd: undefined,
    });
  });

  it('skal vise flere barn', async () => {
    render(<HarAksjonspunktForAvklarAleneomsorgMedFlereBarn.Component />);

    expect(await screen.findByText('Vurder om søker har aleneomsorg for barnet.')).toBeInTheDocument();
    expect(screen.getByText('Barnet, Tutta Utvikler')).toBeInTheDocument();
    expect(screen.getByText('Barnet, Petter Tester')).toBeInTheDocument();
    expect(screen.getByText('Søker har oppgitt å ha aleneomsorg for barnet')).toBeInTheDocument();
  });

  it('skal vurdere at den andre forelderen har rett til foreldrepenger', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<HarAksjonspunktForAvklarAnnenForelderRett.Component submitCallback={lagreVurdering} />);

    expect(await screen.findByText('Vurder om den andre forelderen har rett til foreldrepenger.')).toBeInTheDocument();
    expect(screen.queryByText('Rettighetstype')).not.toBeInTheDocument();

    expect(screen.getAllByText('Har annen forelder rett til foreldrepenger i Norge?')).toHaveLength(2);
    const jaElements = screen.getAllByText('Ja');
    await userEvent.click(jaElements.at(-1)!);

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      kode: '5086',
      begrunnelse: 'Dette er en begrunnelse',
      annenforelderHarRett: true,
      annenforelderMottarUføretrygd: undefined,
    });
  });

  it('skal vurdere at den andre forelderen ikke har rett til foreldrepenger', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<HarAksjonspunktForAvklarAnnenForelderRett.Component submitCallback={lagreVurdering} />);

    expect(await screen.findByText('Vurder om den andre forelderen har rett til foreldrepenger.')).toBeInTheDocument();
    expect(screen.queryByText('Rettighetstype')).not.toBeInTheDocument();

    expect(screen.getAllByText('Har annen forelder rett til foreldrepenger i Norge?')).toHaveLength(2);
    await userEvent.click(screen.getAllByText('Nei').at(-1)!);

    expect(
      screen.getByText('Har annen forelder mottatt pengestøtte tilsvarende foreldrepenger fra land i EØS?'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getAllByText('Nei').at(-1)!);

    expect(await screen.findByText('Mottar annen forelder uføretrygd, jf. § 14-14 tredje ledd?')).toBeInTheDocument();
    await userEvent.click(screen.getAllByText('Ja').at(-1)!);

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      kode: '5086',
      begrunnelse: 'Dette er en begrunnelse',
      annenforelderHarRett: false,
      annenForelderHarRettEØS: false,
      annenforelderMottarUføretrygd: true,
    });
  });

  it('skal vise at bare far har rett til foreldrepenger når mor er uføretrygd', async () => {
    render(<AvklarAnnenForelderRettBareFarRett.Component isReadOnly />);

    expect(await screen.findByText('Rettighetstype')).toBeInTheDocument();
    expect(screen.getAllByText('Har annen forelder rett til foreldrepenger i Norge?')).toHaveLength(2);
    expect(
      screen.getByText('Har annen forelder mottatt pengestøtte tilsvarende foreldrepenger fra land i EØS?'),
    ).toBeInTheDocument();
    expect(screen.getByText('Mottar annen forelder uføretrygd, jf. § 14-14 tredje ledd?')).toBeInTheDocument();
    expect(await screen.findByText('Mor har ikke rett og er uføretrygded i pesys.')).toBeInTheDocument();
    const bekreftOgFortsettKnapp = screen.queryByText('Bekreft og fortsett');
    expect(bekreftOgFortsettKnapp).not.toBeInTheDocument();
    const radiogrupper = screen.getAllByRole('radiogroup');
    expect(radiogrupper).toHaveLength(3);
    for (const rg of radiogrupper) {
      expect(rg).toHaveAttribute('aria-readonly', 'true');
    }

    const jaRadios = screen.getAllByLabelText('Ja');
    const neiRadios = screen.getAllByLabelText('Nei');

    expect(jaRadios).toHaveLength(3);
    expect(neiRadios).toHaveLength(3);

    expect(jaRadios[0]!).not.toBeChecked();
    expect(neiRadios[0]!).toBeChecked();
    expect(jaRadios[1]!).not.toBeChecked();
    expect(neiRadios[1]!).toBeChecked();
    expect(jaRadios[2]!).not.toBeChecked();
    expect(neiRadios[2]!).toBeChecked();
  });

  it('skal vise i readonly modus for historisk valgte options når revurdering åpnes', async () => {
    render(<RevurderingManuell.Component isReadOnly={true} />);

    expect(await screen.findByText('Rettighetstype')).toBeInTheDocument();

    expect(screen.getByLabelText(/Har annen forelder rett til foreldrepenger i Norge?/)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Har annen forelder mottatt pengestøtte tilsvarende foreldrepenger fra land i EØS?/),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Mottar annen forelder uføretrygd, jf. § 14-14 tredje ledd?/)).toBeInTheDocument();

    const radiogrupper = screen.getAllByRole('radiogroup');

    expect(radiogrupper).toHaveLength(3);
    for (const rg of radiogrupper) {
      expect(rg).toHaveAttribute('aria-readonly', 'true');
    }

    const jaRadios = screen.getAllByLabelText('Ja');
    const neiRadios = screen.getAllByLabelText('Nei');

    expect(jaRadios).toHaveLength(3);
    expect(neiRadios).toHaveLength(3);

    expect(jaRadios[0]!).not.toBeChecked();
    expect(neiRadios[0]!).toBeChecked();
    expect(jaRadios[1]!).not.toBeChecked();
    expect(neiRadios[1]!).toBeChecked();
    expect(jaRadios[2]!).toBeChecked();
    expect(neiRadios[2]!).not.toBeChecked();

    const bekreftOgFortsettKnapp = screen.queryByText('Bekreft og fortsett');
    expect(bekreftOgFortsettKnapp).not.toBeInTheDocument();
  });

  it('skal kunne redigere rettighetstype uten overstyrerrolle', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<KanRedigereRettighetstype.Component submitCallback={lagreVurdering} />);

    const redigerKnapp = screen.getByRole('button', { name: 'Rediger rettighetstype' });
    expect(redigerKnapp).toBeInTheDocument();
    await userEvent.click(redigerKnapp);
    await userEvent.selectOptions(screen.getByLabelText('Rettighetstype'), 'BEGGE_RETT');

    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      kode: '6018',
      begrunnelse: 'Dette er en begrunnelse',
      rettighetstype: 'BEGGE_RETT',
    });
  });

  it('skal skjule redigeringsknappen i read-only-modus', () => {
    render(<KanRedigereRettighetstype.Component isReadOnly />);

    expect(screen.queryByRole('button', { name: 'Rediger rettighetstype' })).not.toBeInTheDocument();
  });

  it('skal ikke sende skjulte felter videre når søker endrer til aleneomsorg', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());
    const omsorgOgRett = notEmpty(HarAksjonspunktForAvklarAleneomsorg.composed.args.omsorgOgRett);

    // relasjonsRolleType må vera ulik MORA for at "Mottar annen forelder uføretrygd"-feltet skal visast.
    render(
      <HarAksjonspunktForAvklarAleneomsorg.Component
        submitCallback={lagreVurdering}
        omsorgOgRett={{ ...omsorgOgRett, relasjonsRolleType: 'FARA' }}
      />,
    );

    await userEvent.click(await screen.findByLabelText('Søker har ikke aleneomsorg for barnet'));

    const harRettGruppe = within(
      screen.getByRole('radiogroup', { name: 'Har annen forelder rett til foreldrepenger i Norge?' }),
    );
    await userEvent.click(harRettGruppe.getByLabelText('Nei'));

    const harRettEosGruppe = within(
      screen.getByRole('radiogroup', {
        name: 'Har annen forelder mottatt pengestøtte tilsvarende foreldrepenger fra land i EØS?',
      }),
    );
    await userEvent.click(harRettEosGruppe.getByLabelText('Nei'));

    const uforetrygdGruppe = within(
      screen.getByRole('radiogroup', {
        name: 'Mottar annen forelder uføretrygd, jf. § 14-14 tredje ledd?',
      }),
    );
    await userEvent.click(uforetrygdGruppe.getByLabelText('Ja'));

    await userEvent.click(screen.getByLabelText('Søker har aleneomsorg for barnet'));
    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      kode: '5060',
      begrunnelse: 'Dette er en begrunnelse',
      aleneomsorg: true,
      annenforelderHarRett: undefined,
      annenForelderHarRettEØS: undefined,
      annenforelderMottarUføretrygd: undefined,
    });
  });

  it('skal ikke sende skjulte felter videre når annen forelder har rett i Norge', async () => {
    const lagreVurdering = vi.fn(() => Promise.resolve());

    render(<HarAksjonspunktForAvklarAnnenForelderRett.Component submitCallback={lagreVurdering} />);

    expect(await screen.findByText('Vurder om den andre forelderen har rett til foreldrepenger.')).toBeInTheDocument();

    const harRettGruppe = within(
      screen.getByRole('radiogroup', { name: 'Har annen forelder rett til foreldrepenger i Norge?' }),
    );
    await userEvent.click(harRettGruppe.getByLabelText('Nei'));

    const harRettEosGruppe = within(
      screen.getByRole('radiogroup', {
        name: 'Har annen forelder mottatt pengestøtte tilsvarende foreldrepenger fra land i EØS?',
      }),
    );
    await userEvent.click(harRettEosGruppe.getByLabelText('Nei'));

    const uforetrygdGruppe = within(
      screen.getByRole('radiogroup', {
        name: 'Mottar annen forelder uføretrygd, jf. § 14-14 tredje ledd?',
      }),
    );
    await userEvent.click(uforetrygdGruppe.getByLabelText('Ja'));

    // "Ja" finnes no fleire stader (i nøsta radiogrupper), så vi må vera meir presise enn
    // harRettGruppe (som via `within` også omfattar dei nøsta radiogruppene).
    await userEvent.click(harRettGruppe.getAllByLabelText('Ja')[0]!);
    await userEvent.type(screen.getByLabelText('Vurdering'), 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Bekreft og fortsett'));

    await waitFor(() => expect(lagreVurdering).toHaveBeenCalledTimes(1));
    expect(lagreVurdering).toHaveBeenNthCalledWith(1, {
      kode: '5086',
      begrunnelse: 'Dette er en begrunnelse',
      annenforelderHarRett: true,
      annenForelderHarRettEØS: undefined,
      annenforelderMottarUføretrygd: undefined,
    });
  });

  it('skal vise rå landkode når bostedsland ikke finnes i kodeverket', async () => {
    const omsorgOgRett = notEmpty(HarAksjonspunktForAvklarAnnenForelderRett.composed.args.omsorgOgRett);
    render(
      <HarAksjonspunktForAvklarAnnenForelderRett.Component
        omsorgOgRett={{
          ...omsorgOgRett,
          søknad: {
            ...omsorgOgRett.søknad,
            // "XXX" finnes i kodeverket (Statsløs) - bruk ein oppdikta kode som ikkje finnes.
            annenpartBostedsland: 'IKKE_I_KODEVERKET' as OmsorgOgRett['søknad']['annenpartBostedsland'],
          },
        }}
      />,
    );

    expect(await screen.findByText('IKKE_I_KODEVERKET')).toBeInTheDocument();
  });

  it('skal bruke riktig aksjonspunktbegrunnelse for hvert skjema når begge aksjonspunkt finnes', async () => {
    const omsorgOgRett = notEmpty(HarAksjonspunktForAvklarAleneomsorg.composed.args.omsorgOgRett);
    render(
      <HarAksjonspunktForAvklarAleneomsorg.Component
        isReadOnly
        aksjonspunkterForPanel={[
          lagAksjonspunkt(AksjonspunktKode.MANUELL_KONTROLL_AV_OM_BRUKER_HAR_ALENEOMSORG, {
            status: 'UTFO',
            begrunnelse: 'Begrunnelse for aleneomsorg',
          }),
          lagAksjonspunkt(AksjonspunktKode.AVKLAR_FAKTA_ANNEN_FORELDER_HAR_RETT, {
            status: 'UTFO',
            begrunnelse: 'Begrunnelse for annen forelder',
          }),
        ]}
        omsorgOgRett={{
          ...omsorgOgRett,
          manuellBehandlingResultat: {
            søkerHarAleneomsorg: 'NEI',
            annenpartRettighet: {
              harRettNorge: 'NEI',
              harOppholdEØS: 'IKKE_RELEVANT',
              harRettEØS: 'NEI',
              harUføretrygd: 'JA',
            },
          },
        }}
      />,
    );

    expect(await screen.findByText('Begrunnelse for aleneomsorg')).toBeInTheDocument();
    expect(screen.getByText('Begrunnelse for annen forelder')).toBeInTheDocument();
  });
});
