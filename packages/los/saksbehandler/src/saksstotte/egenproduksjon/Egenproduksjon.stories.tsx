import type { Meta, StoryObj } from '@storybook/react';

import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import { Egenproduksjon } from './Egenproduksjon';

import messages from '../../../i18n/nb_NO.json';

const meta = {
  title: 'saksstotte/Egenproduksjon',
  component: Egenproduksjon,
  decorators: [getIntlDecorator(messages)],
} satisfies Meta<typeof Egenproduksjon>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tall: { ferdigbehandletUtenTotrinn: 3, ferdigbehandletMedTotrinn: 3, venterPåBeslutter: 2, påVent: 1 },
    startÅpen: true,
  },
};

export const Lukket: Story = {
  args: { ...Default.args, startÅpen: false },
};

export const SomBeslutter: Story = {
  args: {
    tall: {
      ferdigbehandletUtenTotrinn: 3,
      ferdigbehandletMedTotrinn: 3,
      venterPåBeslutter: 2,
      besluttet: 4,
      returnert: 1,
      påVent: 1,
    },
    startÅpen: true,
  },
};

export const IngenAktivitet: Story = {
  args: {
    tall: { ferdigbehandletUtenTotrinn: 0, ferdigbehandletMedTotrinn: 0, venterPåBeslutter: 0, påVent: 0 },
    startÅpen: true,
  },
};

export const IHoyreKolonne: Story = {
  decorators: [
    Story => (
      <div style={{ maxWidth: '480px' }}>
        <Story />
      </div>
    ),
  ],
  args: SomBeslutter.args,
};
