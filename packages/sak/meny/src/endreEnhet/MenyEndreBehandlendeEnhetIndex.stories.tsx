import { action } from 'storybook/actions';

import preview from '../../.storybook/preview';
import { MenyEndreBehandlendeEnhetIndex } from './MenyEndreBehandlendeEnhetIndex';

const meta = preview.meta({
  title: 'sak/sak-meny-endre-enhet',
  component: MenyEndreBehandlendeEnhetIndex,
  args: {
    nyBehandlendeEnhet: action('button-click'),
    lukkModal: action('button-click'),
  },
});

export const Default = meta.story({
  args: {
    behandlendeEnhetId: '4292',
    behandlendeEnhetNavn: 'Nav klageinstans Midt-Norge',
    behandlendeEnheter: [
      {
        enhetId: '4292',
        enhetNavn: 'Nav klageinstans Midt-Norge',
      },
      {
        enhetId: '1000',
        enhetNavn: 'Nav Vikafossen',
      },
    ],
  },
});
