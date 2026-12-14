import { useForm } from 'react-hook-form';

import { RhfForm } from '@navikt/ft-form-hooks';
import { action } from 'storybook/actions';

import { promiseAction, withRouter } from '@navikt/fp-storybook-utils';

import preview from '../../.storybook/preview';
import { LagreSoknadPapirsoknadIndex } from './LagreSoknadPapirsoknadIndex';

const meta = preview.meta({
  title: 'ui-komponenter/lagre-soknad',
  component: LagreSoknadPapirsoknadIndex,
  decorators: [withRouter],
  parameters: {
    submitCallback: action('onSubmit'),
  },
  render: function Render(args, { parameters: { submitCallback } }) {
    const formMethods = useForm();
    return (
      <RhfForm
        formMethods={formMethods}
        onSubmit={values => submitCallback(LagreSoknadPapirsoknadIndex.transformValues(values))}
      >
        <LagreSoknadPapirsoknadIndex {...args} />
      </RhfForm>
    );
  },
});

export const Default = meta.story({
  args: {
    readOnly: false,
    submitting: false,
    onSubmitUfullstendigsoknad: promiseAction('onSubmitUfullstendigsoknad'),
    erEndringssøknad: false,
  },
});

export const ErEndringssøknad = meta.story({
  args: {
    readOnly: false,
    submitting: false,
    onSubmitUfullstendigsoknad: promiseAction('onSubmitUfullstendigsoknad'),
    erEndringssøknad: true,
  },
});
