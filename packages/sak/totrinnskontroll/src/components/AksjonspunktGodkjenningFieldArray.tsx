import { useFieldArray, useFormContext } from 'react-hook-form';

import type { FatterVedtakFormValues } from '../types/formValues';
import { GodkjenningPanel } from './GodkjenningPanel';
import { TotrinnskontrollPanel, type TotrinnskontrollPanelProps } from './TotrinnskontrollPanel';

interface Props extends TotrinnskontrollPanelProps {
  readOnly: boolean;
}

export const AksjonspunktGodkjenningFieldArray = ({
  totrinnskontrollSkjermlenkeContext,
  readOnly,
  ...panelProps
}: Props) => {
  const { control } = useFormContext<FatterVedtakFormValues>();
  const { fields } = useFieldArray({
    control,
    name: 'aksjonspunktGodkjenning',
  });

  return (
    <TotrinnskontrollPanel
      {...panelProps}
      totrinnskontrollSkjermlenkeContext={totrinnskontrollSkjermlenkeContext}
      renderVurdering={(aksjonspunkt, label) => {
        const index = fields.findIndex(field => field.aksjonspunktKode === aksjonspunkt.aksjonspunktKode);
        const field = fields[index];

        return field && <GodkjenningPanel key={field.id} index={index} readOnly={readOnly} label={label} />;
      }}
    />
  );
};
