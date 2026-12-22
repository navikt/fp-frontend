import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { lagFagsakBehandling } from '@navikt/fp-storybook-utils';

import { lagTotrinnskontrollContext } from '../testdata/lagTotrinnskontrollContext';
import * as stories from './TotrinnskontrollSakIndex.stories';

const {
  FatterVedtakSomBeslutter,
  FatterVedtakSomBeslutterEtterRetur,
  FatterVedtakSomBeslutterMedAllePunkter,
  FatterVedtakTilbakekreving,
  UtredningSomSaksbehandlerEtterRetur,
} = stories;

describe('TotrinnskontrollSakIndex', () => {
  it('skal vise én skjermlenke og sende inn egne vurderinger for aksjonspunktene under lenken', async () => {
    const lagre = vi.fn<typeof FatterVedtakSomBeslutterMedAllePunkter.composed.args.onSubmit>();

    render(
      <FatterVedtakSomBeslutterMedAllePunkter.Component
        behandling={lagFagsakBehandling({
          status: 'FVED',
          toTrinnsBehandling: true,
          totrinnskontrollÅrsaker: [
            lagTotrinnskontrollContext('FAKTA_OM_FOEDSEL', [
              AksjonspunktKode.SJEKK_TERMINBEKREFTELSE,
              AksjonspunktKode.SJEKK_MANGLENDE_FØDSEL,
            ]),
          ],
        })}
        onSubmit={lagre}
      />,
    );

    expect(await screen.findAllByRole('link', { name: 'Fakta om fødsel' })).toHaveLength(1);

    const termin = screen.getByRole('radiogroup', { name: 'Opplysninger om termin er endret' });
    const fødsel = screen.getByRole('radiogroup', { name: 'Manglende opplysninger om fødsel er endret' });
    expect(termin.querySelector('legend div, legend p')).toBeNull();

    await userEvent.click(within(termin).getByRole('radio', { name: 'Godkjent' }));
    await userEvent.click(within(fødsel).getByRole('radio', { name: 'Vurder på nytt' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Fakta' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Begrunnelse' }), 'Fødselsdatoen må kontrolleres.');
    await userEvent.click(screen.getByRole('button', { name: 'Send til saksbehandler' }));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));

    expect(lagre).toHaveBeenNthCalledWith(1, {
      erAlleAksjonspunktGodkjent: false,
      fatterVedtakAksjonspunktDto: {
        '@type': '5016',
        kode: '5016',
        begrunnelse: undefined,
        aksjonspunktGodkjenningDtos: [
          {
            aksjonspunktKode: AksjonspunktKode.SJEKK_TERMINBEKREFTELSE,
            godkjent: true,
            arsaker: [],
            begrunnelse: undefined,
          },
          {
            aksjonspunktKode: AksjonspunktKode.SJEKK_MANGLENDE_FØDSEL,
            godkjent: false,
            arsaker: ['FEIL_FAKTA'],
            begrunnelse: 'Fødselsdatoen må kontrolleres.',
          },
        ],
      },
    });
  });

  it('skal godkjenne begge aksjonspunktene', async () => {
    const lagre = vi.fn();

    render(<FatterVedtakSomBeslutter.Component onSubmit={lagre} />);

    expect(await screen.findByText('Kontroller endrede opplysninger og faglige vurderinger')).toBeInTheDocument();
    expect(screen.getByText('Formkrav klage NFP')).toBeInTheDocument();
    expect(screen.getByText('Klageresultat NFP')).toBeInTheDocument();

    expect(screen.getByText('Godkjenn vedtaket').closest('button')).toBeDisabled();
    expect(screen.getByText('Send til saksbehandler').closest('button')).toBeDisabled();

    const checkboxes = screen.getAllByText('Godkjent');
    await userEvent.click(checkboxes[0]!);
    await userEvent.click(checkboxes[1]!);

    expect(await screen.findByText('Godkjenn vedtaket')).toBeEnabled();
    expect(screen.getByText('Send til saksbehandler').closest('button')).toBeDisabled();

    await userEvent.click(screen.getByText('Godkjenn vedtaket'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      erAlleAksjonspunktGodkjent: true,
      fatterVedtakAksjonspunktDto: {
        '@type': '5016',
        aksjonspunktGodkjenningDtos: [
          {
            aksjonspunktKode: '5035',
            arsaker: [],
            begrunnelse: undefined,
            godkjent: true,
          },
          {
            aksjonspunktKode: '5082',
            arsaker: [],
            begrunnelse: undefined,
            godkjent: true,
          },
        ],
        begrunnelse: undefined,
        kode: '5016',
      },
    });
  });

  it('skal sortere skjermlenkene og kreve vurdering av alle aksjonspunkter før godkjenning av tilbakekreving', async () => {
    const lagre = vi.fn();

    render(<FatterVedtakTilbakekreving.Component onSubmit={lagre} />);

    const lenker = await screen.findAllByRole('link');
    expect(lenker.map(lenke => lenke.textContent)).toEqual([
      'Fakta om feilutbetaling',
      'Foreldelse',
      'Tilbakekreving',
      'Vedtak',
    ]);

    const godkjennVedtaket = screen.getByRole('button', { name: 'Godkjenn vedtaket' });
    for (const kode of ['7003', '5002', '5004', '5003']) {
      expect(godkjennVedtaket).toBeDisabled();
      const gruppe = screen.getByRole('radiogroup', { name: `Aksjonspunkt ${kode}` });
      await userEvent.click(within(gruppe).getByRole('radio', { name: 'Godkjent' }));
    }

    expect(godkjennVedtaket).toBeEnabled();
    await userEvent.click(godkjennVedtaket);

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenCalledWith({
      erAlleAksjonspunktGodkjent: true,
      fatterVedtakAksjonspunktDto: {
        '@type': '5005',
        kode: '5005',
        begrunnelse: undefined,
        aksjonspunktGodkjenningDtos: ['5002', '5003', '5004', '7003'].map(aksjonspunktKode => ({
          aksjonspunktKode,
          godkjent: true,
          begrunnelse: undefined,
          arsaker: [],
        })),
      },
    });
  });

  it('skal sende tilbake til saksbehandler fordi det er feil i fakta og feil i lovanvendelse', async () => {
    const lagre = vi.fn();

    render(<FatterVedtakSomBeslutter.Component onSubmit={lagre} />);

    expect(await screen.findByText('Kontroller endrede opplysninger og faglige vurderinger')).toBeInTheDocument();
    expect(screen.getByText('Formkrav klage NFP')).toBeInTheDocument();
    expect(screen.getByText('Klageresultat NFP')).toBeInTheDocument();

    await userEvent.click(screen.getAllByText('Godkjent')[0]!);
    await userEvent.click(screen.getAllByText('Vurder på nytt')[1]!);

    expect(await screen.findByText('Årsak til retur')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Fakta'));
    await userEvent.click(screen.getByText('Regel-/lovanvendelse'));

    const begrunnelseInput = screen.getAllByLabelText('Begrunnelse');
    await userEvent.type(begrunnelseInput[1]!, 'Dette er en begrunnelse');

    await userEvent.click(screen.getByText('Send til saksbehandler'));

    await waitFor(() => expect(lagre).toHaveBeenCalledTimes(1));
    expect(lagre).toHaveBeenNthCalledWith(1, {
      erAlleAksjonspunktGodkjent: false,
      fatterVedtakAksjonspunktDto: {
        '@type': '5016',
        aksjonspunktGodkjenningDtos: [
          {
            aksjonspunktKode: '5035',
            arsaker: ['FEIL_FAKTA', 'FEIL_LOV'],
            begrunnelse: 'Dette er en begrunnelse',
            godkjent: false,
          },
          {
            aksjonspunktKode: '5082',
            arsaker: [],
            begrunnelse: undefined,
            godkjent: true,
          },
        ],
        begrunnelse: undefined,
        kode: '5016',
      },
    });
  });

  it('skal vise feilmeldinger når en ikke har fylt ut årsak og begrunnelse', async () => {
    const lagre = vi.fn();

    render(<FatterVedtakSomBeslutter.Component onSubmit={lagre} />);

    expect(await screen.findByText('Kontroller endrede opplysninger og faglige vurderinger')).toBeInTheDocument();
    expect(screen.getByText('Formkrav klage NFP')).toBeInTheDocument();
    expect(screen.getByText('Klageresultat NFP')).toBeInTheDocument();

    await userEvent.click(screen.getAllByText('Godkjent')[0]!);
    await userEvent.click(screen.getAllByText('Vurder på nytt')[1]!);

    expect(await screen.findByText('Årsak til retur')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Send til saksbehandler'));

    expect(await screen.findAllByText('Feltet må fylles ut')).toHaveLength(2);

    expect(lagre).toHaveBeenCalledTimes(0);
  });

  it('skal vise informasjon til saksbehandler om hva som ikke ble godkjent av beslutter', async () => {
    render(<UtredningSomSaksbehandlerEtterRetur.Component />);

    expect(await screen.findByText('Løst aksjonspunkt:')).toBeInTheDocument();
    expect(screen.getByText('Kontroller endrede opplysninger og faglige vurderinger')).toBeInTheDocument();

    expect(screen.getByText('Formkrav klage NFP')).toBeInTheDocument();
    expect(screen.getByText('Regel-/lovanvendelse')).toBeInTheDocument();
    expect(screen.getByText('Fakta')).toBeInTheDocument();
    expect(screen.getByText(/Denne er ikke godkjent fordi/)).toBeInTheDocument();

    expect(screen.getByText('Klageresultat NFP')).toBeInTheDocument();
    expect(screen.getByText('Godkjent')).toBeVisible();
  });

  it('skal ikke forhåndsvise åpne "Vurder på nytt"-bokser når AP aldri har vært sendt tilbake (FAGSYSTEM-424226)', async () => {
    render(<FatterVedtakSomBeslutter.Component />);

    expect(await screen.findByText('Kontroller endrede opplysninger og faglige vurderinger')).toBeInTheDocument();

    // Ingen radioknapp skal være forhåndsvalgt – "Årsak til retur"-seksjonen skal ikke vises
    expect(screen.queryByText('Årsak til retur')).not.toBeInTheDocument();

    // Begge knapper skal være disabled fordi ingenting er vurdert ennå
    expect(screen.getByText('Godkjenn vedtaket').closest('button')).toBeDisabled();
    expect(screen.getByText('Send til saksbehandler').closest('button')).toBeDisabled();
  });

  it('skal forhåndsutfylle "Vurder på nytt" med årsaker når AP faktisk har vært sendt tilbake', async () => {
    render(<FatterVedtakSomBeslutterEtterRetur.Component />);

    expect(await screen.findByText('Kontroller endrede opplysninger og faglige vurderinger')).toBeInTheDocument();

    // Det første AP ble tidligere sendt tilbake – årsak-seksjonen skal vises forhåndsutfylt
    expect(screen.getByText('Årsak til retur')).toBeInTheDocument();
    expect(screen.getByLabelText('Fakta')).toBeChecked();
    expect(screen.getByLabelText('Regel-/lovanvendelse')).toBeChecked();
  });
});
