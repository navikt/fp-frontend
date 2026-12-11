import type { ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  lagFagsak,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { Ytelsefordeling } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { SakenFaktaIndex } from './SakenFaktaIndex';

const defaultYtelsefordeling = {
  førsteUttaksdato: '2019-01-01',
  startDatoForPermisjon: '2019-01-01',
  dekningsgrader: {
    avklartDekningsgrad: 100,
    søker: {
      søknadsdato: '2019-01-02',
      dekningsgrad: 100,
    },
    annenPart: {
      søknadsdato: '2019-01-01',
      dekningsgrad: 80,
    },
  },
} satisfies Ytelsefordeling;

const meta = preview.type<{ args: PanelDataArgs & ComponentProps<typeof SakenFaktaIndex> }>().meta({
  title: 'fakta/fakta-saken',
  component: SakenFaktaIndex,
  decorators: [withMellomlagretFormData, withPanelData],
  args: {
    utlandDokStatus: undefined,
    isReadOnly: false,
    ytelsefordeling: defaultYtelsefordeling,
  },
  render: args => <SakenFaktaIndex {...args} />,
});

export const StartdatoForForeldrepengerOgDekningsgrad = meta.story({
  args: {
    aksjonspunkterForPanel: [],
  },
});

export const StartdatoForForeldrepengerOgDekningsgradMedAnnenPart = meta.story({
  args: {
    aksjonspunkterForPanel: [],
    fagsak: lagFagsak({
      bruker: {
        fødselsdato: '1979-01-01',
        fødselsnummer: '12345678901',
        kjønn: 'K',
        navn: 'Helga Utvikler',
        språkkode: 'NB',
      },
      annenPart: {
        navn: 'Espen Utvikler',
        fødselsdato: '1990-01-01',
        fødselsnummer: '01019012345',
        kjønn: 'M',
        språkkode: 'NB',
      },
    }),
  },
});

export const DekningsgradMedReadOnly = meta.story({
  args: {
    aksjonspunkterForPanel: [],
    fagsak: lagFagsak({
      bruker: {
        fødselsdato: '1979-01-01',
        fødselsnummer: '12345678901',
        kjønn: 'K',
        navn: 'Helga Utvikler',
        språkkode: 'NB',
      },
      annenPart: {
        navn: 'Espen Utvikler',
        fødselsdato: '1990-01-01',
        fødselsnummer: '01019012345',
        kjønn: 'M',
        språkkode: 'NB',
      },
    }),
  },
});

export const ApentAksjonspunktForInnhentingAvDokumentasjon = meta.story({
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AUTOMATISK_MARKERING_AV_UTENLANDSSAK)],
  },
});

export const ApentAksjonspunktForInnhentingAvDokumentasjonVedSvp = meta.story({
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AUTOMATISK_MARKERING_AV_UTENLANDSSAK)],
    fagsak: lagFagsak({ fagsakYtelseType: 'SVP' }),
  },
});

export const AksjonspunktErIkkeGodkjentAvBeslutter = meta.story({
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AUTOMATISK_MARKERING_AV_UTENLANDSSAK)],
    alleMerknaderFraBeslutter: {
      [AksjonspunktKode.AUTOMATISK_MARKERING_AV_UTENLANDSSAK]: {
        notAccepted: true,
      },
    },
  },
});

export const DekningsgradOgStartdatoErEndret = meta.story({
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_DEKNINGSGRAD, {
        status: 'UTFO',
        begrunnelse: 'Dekningsgraden er endret til 80 fordi...',
      }),
      lagAksjonspunkt(AksjonspunktKode.OVERSTYRING_AV_AVKLART_STARTDATO, {
        status: 'UTFO',
        begrunnelse: 'Startdato er endret fordi...',
      }),
    ],
    ytelsefordeling: {
      førsteUttaksdato: '2019-01-01',
      startDatoForPermisjon: '2019-01-01',
      dekningsgrader: {
        avklartDekningsgrad: 80,
        søker: {
          søknadsdato: '2019-01-02',
          dekningsgrad: 100,
        },
      },
    } satisfies Ytelsefordeling,
  },
});

export const HarFåttDekningsgradAksjonspunkt = meta.story({
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AVKLAR_DEKNINGSGRAD)],
    fagsak: lagFagsak({
      bruker: {
        fødselsdato: '1979-01-01',
        fødselsnummer: '12345678901',
        kjønn: 'K',
        navn: 'Helga Utvikler',
        språkkode: 'NB',
      },
      annenPart: {
        navn: 'Espen Utvikler',
        kjønn: 'M',
        fødselsdato: '1990-01-01',
        fødselsnummer: '01019012345',
        språkkode: 'NB',
      },
    }),
    ytelsefordeling: {
      førsteUttaksdato: '2019-01-01',
      startDatoForPermisjon: '2019-01-01',
      dekningsgrader: {
        søker: {
          søknadsdato: '2019-01-02',
          dekningsgrad: 100,
        },
        annenPart: {
          søknadsdato: '2019-01-01',
          dekningsgrad: 80,
        },
      },
    } satisfies Ytelsefordeling,
  },
});

export const HarFåttDekningsgradAksjonspunktMedUkjentAndrePart = meta.story({
  args: {
    aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.AVKLAR_DEKNINGSGRAD)],
    fagsak: lagFagsak({
      bruker: {
        fødselsdato: '1979-01-01',
        fødselsnummer: '12345678901',
        kjønn: 'K',
        navn: 'Helga Utvikler',
        språkkode: 'NB',
      },
      annenPart: undefined,
    }),
    ytelsefordeling: {
      førsteUttaksdato: '2019-01-01',
      startDatoForPermisjon: '2019-01-01',
      dekningsgrader: {
        søker: {
          søknadsdato: '2019-01-02',
          dekningsgrad: 100,
        },
        annenPart: undefined,
      },
    } satisfies Ytelsefordeling,
  },
});

export const DekningsgradAksjonspunktErSendtTIlbakeFraBeslutter = meta.story({
  args: {
    aksjonspunkterForPanel: [
      lagAksjonspunkt(AksjonspunktKode.AVKLAR_DEKNINGSGRAD, {
        begrunnelse: 'Dette er en begrunnelse',
      }),
    ],
    fagsak: lagFagsak({
      bruker: {
        fødselsdato: '1979-01-01',
        fødselsnummer: '12345678901',
        kjønn: 'K',
        navn: 'Helga Utvikler',
        språkkode: 'NB',
      },
      annenPart: {
        navn: 'Espen Utvikler',
        kjønn: 'M',
        fødselsdato: '1990-01-01',
        fødselsnummer: '01019012345',
        språkkode: 'NB',
      },
    }),
    alleMerknaderFraBeslutter: {
      [AksjonspunktKode.AVKLAR_DEKNINGSGRAD]: {
        notAccepted: true,
      },
    },
    ytelsefordeling: {
      førsteUttaksdato: '2019-01-01',
      startDatoForPermisjon: '2019-01-01',
      dekningsgrader: {
        avklartDekningsgrad: 100,
        søker: {
          søknadsdato: '2019-01-02',
          dekningsgrad: 100,
        },
        annenPart: {
          søknadsdato: '2019-01-01',
          dekningsgrad: 80,
        },
      },
    } satisfies Ytelsefordeling,
  },
});
