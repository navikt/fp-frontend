import { useForm } from 'react-hook-form';

import { Button, VStack } from '@navikt/ds-react';
import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import preview from '../../.storybook/preview';
import { OmsorgOgAdopsjonPapirsoknadIndex } from './OmsorgOgAdopsjonPapirsoknadIndex';

const meta = preview.meta({
  title: 'ui-komponenter/omsorg-og-adopsjon',
  component: OmsorgOgAdopsjonPapirsoknadIndex,
  args: {
    fødselsdato: '2026-05-27',
    readOnly: false,
  },
  parameters: {
    submitCallback: action('onSubmit'),
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm({ defaultValues: OmsorgOgAdopsjonPapirsoknadIndex.initialValues() });

    return (
      <RhfForm
        formMethods={formMethods}
        onSubmit={values => submitCallback(OmsorgOgAdopsjonPapirsoknadIndex.transformValues(values))}
      >
        <VStack gap="space-40">
          <OmsorgOgAdopsjonPapirsoknadIndex {...args} />
          <Button size="small" variant="primary">
            Lagreknapp (Kun for test)
          </Button>
        </VStack>
      </RhfForm>
    );
  },
});

export const ForFodselEngangstønad = meta.story({
  args: {
    isForeldrepengerFagsak: false,
    familieHendelseType: 'FODSL',
  },
});

export const ForAdopsjonEngangstønad = meta.story({
  args: {
    isForeldrepengerFagsak: false,
    familieHendelseType: 'ADPSJN',
  },
});

export const ForAdopsjonForeldrepenger = meta.story({
  args: {
    isForeldrepengerFagsak: true,
    familieHendelseType: 'ADPSJN',
  },
});
