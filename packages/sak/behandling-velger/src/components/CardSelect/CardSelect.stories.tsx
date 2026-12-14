import { useState } from 'react';

import { action } from 'storybook/actions';

import preview from '../../../.storybook/preview';
import { CardSelect } from './CardSelect';

const meta = preview.meta({
  title: 'sak/sak-behandling-velger/CardSelect',
  component: CardSelect,
  args: {
    options: [
      {
        value: 'epost',
        label: (
          <div>
            <strong>E-post</strong>
            <p>Varsel i innboksen</p>
            <button type="button" tabIndex={-1} onClick={action('vis-detaljer')}>
              Vis detaljer
            </button>
          </div>
        ),
        ariaLabel: 'E-post',
      },
      {
        value: 'sms',
        label: (
          <span>
            <strong>SMS</strong> <small>Til mobil</small>
          </span>
        ),
      },
    ],
    value: 'sms',
    placeholder: (
      <div>
        <strong>Velg kontaktmåte</strong>
        <p>Hvordan vil du bli varslet?</p>
      </div>
    ),
    emptyContent: <p>Ingen kontaktmåter er tilgjengelige</p>,
    open: false,
    openLabel: 'Åpne valg',
    closeLabel: 'Lukk valg',
    onOpenChange: action('åpne-lukk'),
    onChange: action('velg'),
  },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    const [value, setValue] = useState(args.value);

    return (
      <CardSelect
        {...args}
        open={open}
        value={value}
        onOpenChange={åpen => {
          args.onOpenChange(åpen);
          setOpen(åpen);
        }}
        onChange={nyVerdi => {
          args.onChange(nyVerdi);
          setValue(nyVerdi);
        }}
      />
    );
  },
});

export const Default = meta.story();

export const Unselected = meta.story({
  args: { value: undefined },
});

export const SingleOption = meta.story({
  args: {
    value: undefined,
    options: [{ value: 'sms', label: <strong>SMS</strong> }],
  },
});

export const Empty = meta.story({
  args: { options: [], value: undefined },
});
