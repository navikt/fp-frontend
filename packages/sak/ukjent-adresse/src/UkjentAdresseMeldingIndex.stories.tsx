import type { ReactRenderer } from '@storybook/react';
import type { DecoratorFunction } from 'storybook/internal/types';

import preview from '../.storybook/preview';
import { UkjentAdresseMeldingIndex } from './UkjentAdresseMeldingIndex';

const withWidthProvider: DecoratorFunction<ReactRenderer> = Story => (
  <div style={{ width: '600px' }}>
    <Story />
  </div>
);

const meta = preview.meta({
  title: 'sak/sak-ukjent-adresse',
  component: UkjentAdresseMeldingIndex,
  decorators: [withWidthProvider],
});

export const IngenAdresse = meta.story();
