import { withRouter } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { SoknadRegistrertModal } from './SoknadRegistrertModal';

const meta = preview.meta({
  component: SoknadRegistrertModal,
  decorators: [withRouter],
});

export const Default = meta.story({
  args: {
    isOpen: true,
  },
});
