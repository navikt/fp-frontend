import {
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { Box, Popover } from '@navikt/ds-react';

import { CardSelectItem } from './CardSelectItem';
import { CardSelectTrigger, type CardSelectTriggerHandle } from './CardSelectTrigger';
import { useAvailableMenuHeight } from './useAvailableMenuHeight';

import styles from './cardSelect.module.css';

export type CardSelectOption = {
  value: string;
  /** Lenker og knapper i label må ha tabIndex={-1}. De nås med venstre/høyre piltast, også på et statisk kort. */
  label: ReactNode;
  ariaLabel?: string;
  /** Gjør kortet til en lenke, slik at Cmd/Ctrl-klikk og midtklikk åpner valget i ny fane. */
  href?: string;
};

export type CardSelectHandle = {
  focusSelected: () => void;
};

interface Props {
  ref?: Ref<CardSelectHandle>;
  options: CardSelectOption[];
  value?: string;
  placeholder: ReactNode;
  emptyContent: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (value: string) => void;
  openLabel: string;
  closeLabel: string;
}

export const CardSelect = ({
  ref,
  options,
  value,
  placeholder,
  emptyContent,
  open,
  onOpenChange,
  onChange,
  openLabel,
  closeLabel,
}: Props) => {
  const listeId = useId();
  const [utløserElement, setUtløserElement] = useState<HTMLDivElement | null>(null);
  const utløserRef = useRef<CardSelectTriggerHandle>(null);
  const menyRef = useRef<HTMLDivElement>(null);
  const listeRef = useRef<HTMLUListElement>(null);
  const fokusIndexRef = useRef<number | undefined>(undefined);
  const [fokusForespørsel, setFokusForespørsel] = useState(0);
  const valgt = options.find(option => option.value === value);
  const erStatisk = options.length === 0 || (options.length === 1 && !!valgt);
  const erMenyÅpen = open && !erStatisk;

  useAvailableMenuHeight(utløserElement, menyRef, erMenyÅpen);

  useImperativeHandle(
    ref,
    () => ({
      focusSelected: () => {
        fokusIndexRef.current = Math.max(
          0,
          options.findIndex(option => option.value === value),
        );
        setFokusForespørsel(forrige => forrige + 1);
        if (!erStatisk) {
          onOpenChange(true);
        }
      },
    }),
    [erStatisk, options, value, onOpenChange],
  );

  useLayoutEffect(() => {
    const fokusIndex = fokusIndexRef.current;
    if (fokusIndex === undefined || (!erMenyÅpen && !erStatisk)) {
      return;
    }
    fokusIndexRef.current = undefined;
    if (erStatisk) {
      utløserRef.current?.focus();
    } else {
      const index = Math.min(fokusIndex, options.length - 1);
      listeRef.current?.children[index]?.querySelector<HTMLElement>('[data-primary]')?.focus();
    }
  }, [erMenyÅpen, erStatisk, fokusForespørsel, options]);

  const toggleMeny: MouseEventHandler<HTMLButtonElement> = event => {
    fokusIndexRef.current = !erMenyÅpen && event.detail === 0 ? 0 : undefined;
    onOpenChange(!erMenyÅpen);
  };

  const lukkMeny = () => {
    onOpenChange(false);
    if (listeRef.current?.contains(document.activeElement)) {
      utløserRef.current?.focus();
    }
  };

  const velg = (nyVerdi: string) => {
    lukkMeny();
    if (nyVerdi !== value) {
      // Det eneste valget gjør kortet statisk, så fokus må flyttes til kortet når primærknappen forsvinner.
      if (options.length === 1) {
        fokusIndexRef.current = 0;
      }
      onChange(nyVerdi);
    }
  };

  const håndterTast: KeyboardEventHandler<HTMLDivElement> = event => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)
    ) {
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      flyttFokusMellomHandlinger(finnHandlingerIKortetMedFokus(utløserElement, listeRef.current), event.key);
      return;
    }

    if (erStatisk) {
      return;
    }

    event.preventDefault();

    if (!erMenyÅpen) {
      switch (event.key) {
        case 'ArrowDown':
          fokusIndexRef.current = 0;
          break;
        case 'End':
          fokusIndexRef.current = options.length - 1;
          break;
        case 'PageDown':
          fokusIndexRef.current = Math.min(5, options.length - 1);
          break;
        default:
          return;
      }
      onOpenChange(true);
      return;
    }

    const rader = Array.from(listeRef.current?.children ?? []);
    if (rader.length === 0) {
      return;
    }
    const aktivIndex = rader.findIndex(rad => rad.contains(document.activeElement));

    let nesteIndex = 0;
    switch (event.key) {
      case 'ArrowDown':
        nesteIndex = Math.min(aktivIndex + 1, rader.length - 1);
        break;
      case 'ArrowUp':
        if (aktivIndex === 0) {
          lukkMeny();
          return;
        }
        if (aktivIndex < 0) {
          return;
        }
        nesteIndex = aktivIndex - 1;
        break;
      case 'Home':
        break;
      case 'End':
        nesteIndex = rader.length - 1;
        break;
      case 'PageUp':
        if (aktivIndex < 0) {
          return;
        }
        nesteIndex = Math.max(aktivIndex - 6, 0);
        break;
      case 'PageDown':
        nesteIndex = Math.min(aktivIndex + 6, rader.length - 1);
        break;
    }
    rader[nesteIndex]?.querySelector<HTMLElement>('[data-primary]')?.focus();
  };

  const liste = (
    <ul ref={listeRef} id={listeId} className={styles['list']} hidden={!erMenyÅpen}>
      {erMenyÅpen &&
        options.map(option => (
          <li key={option.value} data-testid={`card-select-option-${option.value}`}>
            <CardSelectItem option={option} selected={option.value === value} onSelect={() => velg(option.value)} />
          </li>
        ))}
    </ul>
  );

  return (
    <Box data-color="neutral" width="100%" className={styles['root']} onKeyDown={håndterTast}>
      {options.length === 0 && (
        <Box background="raised" borderWidth="1" borderColor="neutral" borderRadius="8" padding="space-16">
          {emptyContent}
        </Box>
      )}
      {options.length > 0 && (
        <div ref={setUtløserElement} className={styles['selected']} data-testid="card-select-selected">
          <CardSelectTrigger
            ref={utløserRef}
            listeId={listeId}
            label={valgt?.label ?? placeholder}
            ariaLabel={valgt?.ariaLabel}
            isStatic={erStatisk}
            open={erMenyÅpen}
            onToggle={toggleMeny}
            toggleLabel={erMenyÅpen ? closeLabel : openLabel}
          />
        </div>
      )}
      {options.length > 0 && (
        <Popover
          ref={menyRef}
          anchorEl={utløserElement}
          open={erMenyÅpen}
          onClose={lukkMeny}
          placement="bottom-start"
          offset={4}
          className={styles['menu']}
        >
          {liste}
        </Popover>
      )}
    </Box>
  );
};

// Kortet med fokus er enten det valgte kortet (også når det er statisk) eller en rad i menyen.
const finnHandlingerIKortetMedFokus = (valgtKort: HTMLElement | null, liste: HTMLElement | null): HTMLElement[] => {
  const aktivtElement = document.activeElement;
  const kort = valgtKort?.contains(aktivtElement)
    ? valgtKort
    : Array.from(liste?.children ?? []).find(rad => rad.contains(aktivtElement));
  return Array.from(kort?.querySelectorAll<HTMLElement>('[role="group"], a[href], button:not(:disabled)') ?? []);
};

const flyttFokusMellomHandlinger = (handlinger: HTMLElement[], tast: 'ArrowLeft' | 'ArrowRight') => {
  const index = handlinger.indexOf(document.activeElement as HTMLElement);
  handlinger[tast === 'ArrowRight' ? index + 1 : index - 1]?.focus();
};
