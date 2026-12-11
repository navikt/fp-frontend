import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import { alleKodeverk } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import type { OppholdINorgeFormValues } from './components/OppholdINorgePanel';
import { OppholdINorgePapirsoknadIndex } from './OppholdINorgePapirsoknadIndex';

const meta = preview.meta({
  title: 'ui-komponenter/opphold-i-norge',
  component: OppholdINorgePapirsoknadIndex,
  parameters: {
    submitCallback: action('onSubmit'),
  },
  args: {
    readOnly: false,
    alleKodeverk: alleKodeverk,
    mottattDato: '2022-05-30',
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm({
      defaultValues: OppholdINorgePapirsoknadIndex.initialValues(),
    });

    return (
      <RhfForm
        formMethods={formMethods}
        onSubmit={(values: OppholdINorgeFormValues) =>
          submitCallback(OppholdINorgePapirsoknadIndex.transformValues(values))
        }
      >
        <VStack gap="space-40">
          <OppholdINorgePapirsoknadIndex {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const ForFodsel = meta.story({
  args: {
    erAdopsjon: false,
  },
});

export const ForAdopsjon = meta.story({
  args: {
    erAdopsjon: true,
  },
});
