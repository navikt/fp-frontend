import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import preview from '../../.storybook/preview';
import { BehovForTilretteleggingPanel } from './BehovForTilretteleggingPanel';

const meta = preview.meta({
  title: 'ui-komponenter/tilrettelegging-svp',
  component: BehovForTilretteleggingPanel,
  parameters: {
    submitCallback: action('onSubmit'),
  },
  args: {
    readOnly: false,
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm({
      defaultValues: BehovForTilretteleggingPanel.initialValues(),
    });

    return (
      <RhfForm
        formMethods={formMethods}
        onSubmit={values => submitCallback(BehovForTilretteleggingPanel.transformValues(values))}
      >
        <VStack gap="space-40">
          <BehovForTilretteleggingPanel {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const Default = meta.story();
