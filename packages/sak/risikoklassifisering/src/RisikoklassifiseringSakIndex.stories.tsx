import { useState } from 'react';

import { action } from 'storybook/actions';

import { AksjonspunktKode } from '@navikt/fp-kodeverk';
import { alleKodeverk, lagAksjonspunkt } from '@navikt/fp-storybook-utils';

import preview from '../.storybook/preview';
import { RisikoklassifiseringSakIndex } from './RisikoklassifiseringSakIndex';

const meta = preview.meta({
  title: 'sak/sak-risikoklassifisering',
  component: RisikoklassifiseringSakIndex,
  args: {
    faresignalVurderinger: alleKodeverk['FaresignalVurdering'],
    submitAksjonspunkt: action('button-click'),
    toggleRiskPanel: action('button-click'),
    isPanelOpen: false,
    readOnly: false,
  },
  render: function Render(storyArgs) {
    const [args, setArgs] = useState(storyArgs);

    const toggleRiskPanel = () => {
      args.toggleRiskPanel();
      setArgs(oldArgs => ({ ...oldArgs, isPanelOpen: true }));
    };

    return (
      <div style={{ width: '600px' }}>
        <RisikoklassifiseringSakIndex {...args} toggleRiskPanel={toggleRiskPanel} />
      </div>
    );
  },
});

export const IngenRisikoklassifisering = meta.story();

export const LavRisikoklassifisering = meta.story({
  args: {
    risikoklassifisering: {
      kontrollresultat: 'IKKE_HOY',
    },
  },
});

export const HøyRisikoklassifisering = meta.story({
  args: {
    aksjonspunkt: lagAksjonspunkt(AksjonspunktKode.VURDER_FARESIGNALER),
    risikoklassifisering: {
      kontrollresultat: 'HOY',
      medlFaresignaler: {
        faresignaler: ['Faresignal 1'],
      },
      iayFaresignaler: {
        faresignaler: ['Faresignal 2', 'Faresignal 3', 'Faresignal 4'],
      },
    },
  },
});
