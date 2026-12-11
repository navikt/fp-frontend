import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';

import preview from '../../.storybook/preview';
import { SoknadData } from '../felles/SoknadData';
import { RettigheterPapirsoknadIndex } from './RettigheterPapirsoknadIndex';

const meta = preview.meta({
  title: 'ui-komponenter/rettigheter',
  component: RettigheterPapirsoknadIndex,
  args: {
    readOnly: false,
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm();

    return (
      <RhfForm
        formMethods={formMethods}
        onSubmit={values => submitCallback(RettigheterPapirsoknadIndex.transformValues(values))}
      >
        <VStack gap="space-40">
          <RettigheterPapirsoknadIndex {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const MorFødsel = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'FODSL', 'MOR'),
  },
});

export const FarFodsel = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'FODSL', 'FAR'),
  },
});

export const MorAdopterer = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'ADPSJN', 'MOR'),
  },
});
export const FarAdopterer = meta.story({
  args: {
    soknadData: new SoknadData('FP', 'ADPSJN', 'FAR'),
  },
});
