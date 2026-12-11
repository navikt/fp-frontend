import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import preview from '../../.storybook/preview';
import { TerminOgFodselPanel } from './TerminOgFodselPanel';

const meta = preview.meta({
  title: 'ui-komponenter/termin-og-fodsel',
  component: TerminOgFodselPanel,
  parameters: {
    submitCallback: action('onSubmit'),
  },
  args: {
    readOnly: false,
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm();
    return (
      <RhfForm
        formMethods={formMethods}
        onSubmit={values => submitCallback(TerminOgFodselPanel.transformValues(values))}
      >
        <VStack gap="space-40">
          <TerminOgFodselPanel {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const ForeldrepengeSak = meta.story({
  args: {
    erForeldrepenger: true,
  },
});

export const ErIkkeForeldrepengeSak = meta.story({
  args: {
    erForeldrepenger: false,
  },
});
