import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import preview from '../../.storybook/preview';
import { BekreftelsePanel } from './BekreftelsePanel';

const meta = preview.meta({
  title: 'ui-komponenter/bekreftelse',
  component: BekreftelsePanel,
  parameters: {
    submitCallback: action('onSubmit'),
  },
  args: {
    readOnly: false,
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm();

    return (
      <RhfForm formMethods={formMethods} onSubmit={values => submitCallback(BekreftelsePanel.transformValues(values))}>
        <VStack gap="space-40">
          <BekreftelsePanel {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const Default = meta.story({
  args: {
    annenForelderInformertRequired: false,
  },
});

export const MedObligatoriskFeltFordiAnnenForelderErInformert = meta.story({
  args: {
    annenForelderInformertRequired: true,
  },
});
