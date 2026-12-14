import preview from '../../../.storybook/preview';
import { FaktaFraFReg } from './FaktaFraFReg';

const meta = preview.meta({
  component: FaktaFraFReg,
  args: {},
});

export const IngenBarn = meta.story({
  args: {
    barna: [],
  },
});

export const EttBarn = meta.story({
  args: {
    barna: [
      {
        fødselsdato: '2025-06-03',
      },
    ],
  },
});

export const EttBarnMedDødsdato = meta.story({
  args: {
    barna: [
      {
        fødselsdato: '2025-05-28',
        dødsdato: '2025-06-01',
      },
    ],
  },
});

export const ToBarnMedEnDødsdato = meta.story({
  args: {
    barna: [
      {
        fødselsdato: '2025-05-01',
        dødsdato: '2025-05-02',
      },
      {
        fødselsdato: '2025-05-03',
      },
    ],
  },
});

export const ToBarnMedLikFødselsdato = meta.story({
  args: {
    barna: [
      {
        fødselsdato: '2025-05-03',
        dødsdato: '2025-05-04',
      },
      {
        fødselsdato: '2025-05-03',
      },
    ],
  },
});
