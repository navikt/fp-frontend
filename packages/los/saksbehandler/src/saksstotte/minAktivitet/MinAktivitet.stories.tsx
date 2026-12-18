import { getIntlDecorator } from '@navikt/fp-storybook-utils';

import preview from '../../../.storybook/preview';
import { MinAktivitet, type MinAktivitetTall } from './MinAktivitet';

import messages from '../../../i18n/nb_NO.json';

const withIntl = getIntlDecorator(messages);

const saksbehandlerTall: MinAktivitetTall = {
  ferdigbehandletUtenTotrinn: 3,
  ferdigbehandletMedTotrinn: 3,
  venterPåBeslutter: 2,
  returnertFraBeslutter: 1,
  påVent: 1,
};

const beslutterTall: MinAktivitetTall = {
  ...saksbehandlerTall,
  besluttet: 4,
  returnertSomBeslutter: 1,
};

const meta = preview.meta({
  title: 'saksstotte/MinAktivitet',
  component: MinAktivitet,
  decorators: [withIntl],
  args: {
    startÅpen: true,
  },
});

export const Default = meta.story({
  args: {
    tall: saksbehandlerTall,
  },
});

export const Lukket = meta.story({
  args: {
    tall: saksbehandlerTall,
    startÅpen: false,
  },
});

export const SomBeslutter = meta.story({
  args: {
    tall: beslutterTall,
  },
});

export const IngenAktivitet = meta.story({
  args: {
    tall: {
      ferdigbehandletUtenTotrinn: 0,
      ferdigbehandletMedTotrinn: 0,
      venterPåBeslutter: 0,
      returnertFraBeslutter: 0,
      påVent: 0,
    },
  },
});

export const IHoyreKolonne = meta.story({
  decorators: [
    Story => (
      <div style={{ maxWidth: '480px' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    tall: beslutterTall,
  },
});
