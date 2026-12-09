import { type MouseEventHandler, useId } from 'react';

import { CheckmarkIcon } from '@navikt/aksel-icons';
import { Box } from '@navikt/ds-react';

import type { CardSelectOption } from './CardSelect';

import styles from './card.module.css';

interface Props {
  option: CardSelectOption;
  selected: boolean;
  onSelect: () => void;
}

export const CardSelectItem = ({ option, selected, onSelect }: Props) => {
  const labelId = useId();

  const håndterKlikk: MouseEventHandler = event => {
    // Med modifikatortast lar vi nettleseren åpne lenken selv, for eksempel i ny fane.
    if (option.href && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
      return;
    }
    event.preventDefault();
    onSelect();
  };

  const primærHandling = {
    'data-primary': true,
    className: styles['primaryAction'],
    onClick: håndterKlikk,
    'aria-label': option.ariaLabel,
    'aria-labelledby': option.ariaLabel ? undefined : labelId,
    'aria-describedby': option.ariaLabel ? labelId : undefined,
    'aria-current': selected || undefined,
    tabIndex: -1,
  };

  return (
    <Box
      data-color={selected ? 'accent' : 'neutral'}
      background="raised"
      paddingBlock="space-8"
      paddingInline="space-16"
      borderRadius="8"
      data-interactive
      data-pressed={selected || undefined}
      className={styles['card']}
    >
      {option.href ? <a href={option.href} {...primærHandling} /> : <button type="button" {...primærHandling} />}
      <div id={labelId} className={styles['content']}>
        {option.label}
      </div>
      <span className={styles['selectedIcon']}>{selected && <CheckmarkIcon aria-hidden fontSize="1.5rem" />}</span>
    </Box>
  );
};
