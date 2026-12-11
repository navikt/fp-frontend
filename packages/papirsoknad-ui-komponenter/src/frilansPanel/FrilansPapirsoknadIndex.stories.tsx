import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import preview from '../../.storybook/preview';
import { FrilansPapirsoknadIndex } from './FrilansPapirsoknadIndex';

const meta = preview.meta({
  title: 'ui-komponenter/frilans',
  component: FrilansPapirsoknadIndex,
  parameters: {
    submitCallback: action('onSubmit'),
  },
  args: {
    readOnly: false,
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm({
      defaultValues: FrilansPapirsoknadIndex.initialValues(),
    });

    return (
      <RhfForm
        formMethods={formMethods}
        onSubmit={values => submitCallback(FrilansPapirsoknadIndex.transformValues(values))}
      >
        <VStack gap="space-40">
          <FrilansPapirsoknadIndex {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const Default = meta.story();
