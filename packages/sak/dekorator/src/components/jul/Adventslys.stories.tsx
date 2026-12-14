import { RawIntlProvider } from 'react-intl';

import { InternalHeader } from '@navikt/ds-react';
import { createIntl } from '@navikt/ft-utils';

import preview from '../../../.storybook/preview';
import { Adventslys } from './Adventslys';

import messages from '../../../i18n/nb_NO.json';

const intl = createIntl(messages);

const meta = preview.meta({
  title: 'sak/sak-dekoratør/adventslys',
  component: Adventslys,
  decorators: [
    Story => (
      <RawIntlProvider value={intl}>
        <InternalHeader>
          <InternalHeader.Title>Svangerskap, fødsel og adopsjon</InternalHeader.Title>
          <Story />
        </InternalHeader>
      </RawIntlProvider>
    ),
  ],
});

export const FørsteSøndagIAdvent = meta.story({
  args: { dato: new Date(2026, 10, 29) },
});

export const AndreSøndagIAdvent = meta.story({
  args: { dato: new Date(2026, 11, 6) },
});

export const TredjeSøndagIAdvent = meta.story({
  args: { dato: new Date(2026, 11, 13) },
});

export const FjerdeSøndagIAdvent = meta.story({
  args: { dato: new Date(2026, 11, 20) },
});

export const Jul = meta.story({
  args: { dato: new Date(2026, 11, 26) },
});

export const UtenforAdvent = meta.story({
  args: { dato: new Date(2026, 10, 28) },
});

export const VelgDato = meta.story({
  args: { dato: new Date(2026, 11, 6) },
  argTypes: {
    dato: { control: 'date' },
  },
  // Dato-kontrollen i Storybook gir et tidsstempel, ikke et Date-objekt
  render: ({ dato }) => <Adventslys dato={dato ? new Date(dato) : undefined} />,
});
