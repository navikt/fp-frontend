import { BodyShort, Button } from '@navikt/ds-react';
import { action } from 'storybook/actions';

import preview from '../.storybook/preview';
import { Periodedetaljer } from './Periodedetaljer';

const meta = preview.meta({
  title: 'ui-komponenter/Periodedetaljer',
  component: Periodedetaljer,
  args: {
    overskrift: 'Detaljer for valgt periode',
    children: <BodyShort size="small">Dagsats: 1 200 kroner</BodyShort>,
    velgForrigePeriode: action('Velg forrige periode'),
    velgNestePeriode: action('Velg neste periode'),
    lukkPeriode: action('Lukk periode'),
  },
});

export const Standard = meta.story({});

export const MedEkstraHandling = meta.story({
  args: {
    handling: (
      <Button data-color="neutral" size="xsmall" variant="tertiary" onClick={action('Del opp perioden')}>
        Del opp perioden
      </Button>
    ),
  },
});

export const MedFlereDetaljer = meta.story({
  args: {
    children: (
      <>
        <BodyShort size="small">1. til 15. juni 2026</BodyShort>
        <BodyShort size="small">Aktivitet: arbeidstaker</BodyShort>
      </>
    ),
  },
});
