import { type ComponentProps } from 'react';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import {
  lagAksjonspunkt,
  type PanelDataArgs,
  withMellomlagretFormData,
  withPanelData,
} from '@navikt/fp-storybook-utils';
import type { Soknad } from '@navikt/fp-types';

import preview from '../.storybook/preview';
import { VurderSoknadsfristForeldrepengerIndex } from './VurderSoknadsfristForeldrepengerIndex';

const soknad = {
  mottattDato: '2019-01-01',
  søknadsfrist: {
    gjeldendeMottattDato: '2019-01-01',
    dagerOversittetFrist: 2,
    søknadsperiodeStart: '2019-01-01',
    søknadsperiodeSlutt: '2019-01-10',
    utledetSøknadsfrist: '2019-10-01',
  },
  manglendeVedlegg: [],
} satisfies Soknad;

const meta = preview
  .type<{ args: PanelDataArgs & ComponentProps<typeof VurderSoknadsfristForeldrepengerIndex> }>()
  .meta({
    title: 'prosess/prosess-soknadsfrist',
    component: VurderSoknadsfristForeldrepengerIndex,
    decorators: [withMellomlagretFormData, withPanelData],
    args: {
      soknad,
      aksjonspunkterForPanel: [lagAksjonspunkt(AksjonspunktKode.MANUELL_VURDERING_AV_SØKNADSFRIST)],
    },
    render: args => <VurderSoknadsfristForeldrepengerIndex {...args} />,
  });

export const PanelForSoknadsfrist = meta.story();
