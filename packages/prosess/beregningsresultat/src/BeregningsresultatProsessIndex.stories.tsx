import preview from '../.storybook/preview';
import { BeregningsresultatProsessIndex } from './BeregningsresultatProsessIndex';

const meta = preview.meta({
  title: 'prosess/prosess-beregningsresultat',
  component: BeregningsresultatProsessIndex,
  args: {
    beregningresultatEngangsstonad: {
      beregnetTilkjentYtelse: 92_000,
      antallBarn: 1,
      satsVerdi: 92_000,
    },
  },
  render: args => <BeregningsresultatProsessIndex {...args} />,
});

export const Default = meta.story();
