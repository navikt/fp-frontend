import {
  type MouseEventHandler,
  type ReactNode,
  type Ref,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { ChevronDownIcon, ChevronUpIcon } from '@navikt/aksel-icons';
import { Box } from '@navikt/ds-react';

import styles from './card.module.css';

export type CardSelectTriggerHandle = {
  focus: () => void;
};

interface Props {
  ref?: Ref<CardSelectTriggerHandle>;
  listeId: string;
  label: ReactNode;
  ariaLabel?: string;
  isStatic: boolean;
  open: boolean;
  onToggle: MouseEventHandler<HTMLButtonElement>;
  toggleLabel: string;
}

export const CardSelectTrigger = ({ ref, listeId, label, ariaLabel, isStatic, open, onToggle, toggleLabel }: Props) => {
  const labelId = useId();
  const toggleId = useId();
  const kortRef = useRef<HTMLDivElement>(null);
  const knappRef = useRef<HTMLButtonElement>(null);
  const [harHandlinger, setHarHandlinger] = useState(false);

  useLayoutEffect(() => {
    setHarHandlinger(!!kortRef.current?.querySelector('a[href], button:not(:disabled)'));
  }, [isStatic, label]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => (isStatic ? kortRef.current : knappRef.current)?.focus(),
    }),
    [isStatic],
  );

  // Et statisk kort med lenker eller knapper får en tabulatorstopp, så handlingene nås med piltastene.
  const statiskTabIndex = harHandlinger ? 0 : -1;

  return (
    <Box
      ref={kortRef}
      data-color="neutral"
      background="raised"
      paddingBlock="space-8"
      paddingInline="space-16"
      borderRadius="8"
      data-interactive={!isStatic}
      className={`${styles['card']} ${styles['trigger']}`}
      role={isStatic ? 'group' : undefined}
      tabIndex={isStatic ? statiskTabIndex : undefined}
      // Statisk kort vises bare når det eneste valget er valgt.
      aria-current={isStatic || undefined}
      aria-label={isStatic ? ariaLabel : undefined}
      aria-labelledby={isStatic && !ariaLabel ? labelId : undefined}
      aria-describedby={isStatic && ariaLabel ? labelId : undefined}
    >
      {!isStatic && (
        <button
          ref={knappRef}
          type="button"
          data-primary
          className={`${styles['primaryAction']} ${styles['triggerAction']}`}
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={listeId}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : labelId}
          aria-describedby={ariaLabel ? `${toggleId} ${labelId}` : toggleId}
        />
      )}
      <div id={labelId} className={styles['content']}>
        {label}
      </div>
      {!isStatic && (
        <>
          <span id={toggleId} hidden>
            {toggleLabel}
          </span>
          {/* Dekorativt: klikk går gjennom til primærknappen, som eier åpne/lukk */}
          <span className={styles['chevron']} aria-hidden>
            {open ? <ChevronUpIcon fontSize="2rem" /> : <ChevronDownIcon fontSize="2rem" />}
          </span>
        </>
      )}
    </Box>
  );
};
