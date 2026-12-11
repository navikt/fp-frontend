import { type ComponentProps } from 'react';

import { action } from 'storybook/actions';

import { withRouter } from '@navikt/fp-storybook-utils';

import mal from '../.storybook/brevmal/mal.html?raw';
import redigertInnhold from '../.storybook/brevmal/redigertInnhold.html?raw';
import preview from '../.storybook/preview';
import { BrevRedigeringModal } from './BrevRedigeringModal';

const meta = preview.type<{ args: ComponentProps<typeof BrevRedigeringModal> }>().meta({
  title: 'brev-editor/BrevRedigeringModal',
  component: BrevRedigeringModal,
  decorators: [withRouter],
  args: {
    mellomlagreOgHentPåNytt: action('mellomlagreOgHentPåNytt') as (html?: string) => Promise<void>,
    setVisRedigeringModal: action('setVisRedigeringModal'),
    forhåndsvisBrev: action('forhåndsvisBrev'),
    opprinneligHtml: mal,
    redigertHtml: null,
    isReadOnly: false,
  },
});

export const MedOpprinneligHtml = meta.story();

export const MedRedigertHtml = meta.story({
  args: {
    redigertHtml: redigertInnhold,
  },
});

export const ReadOnly = meta.story({
  args: {
    isReadOnly: true,
  },
});
