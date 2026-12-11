import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import { alleKodeverk } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { PermisjonIndex } from './PermisjonIndex';

const meta = preview.meta({
  title: 'ui-komponenter/permisjon',
  component: PermisjonIndex,
  parameters: {
    submitCallback: action('onSubmit'),
  },
  args: {
    readOnly: false,
    alleKodeverk: alleKodeverk,
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm({
      defaultValues: PermisjonIndex.initialValues(),
    });

    return (
      <RhfForm formMethods={formMethods} onSubmit={values => submitCallback(PermisjonIndex.transformValues(values))}>
        <VStack gap="space-40">
          <PermisjonIndex {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const SokerErMor = meta.story({
  args: {
    foreldreType: 'MOR',
    erEndringssøknad: false,
  },
});

export const SokerErFar = meta.story({
  args: {
    foreldreType: 'FAR',
    erEndringssøknad: false,
  },
});

export const ErEndringssøknad = meta.story({
  args: {
    foreldreType: 'MOR',
    erEndringssøknad: true,
  },
});
