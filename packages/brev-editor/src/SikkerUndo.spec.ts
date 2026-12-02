import type EditorJS from '@editorjs/editorjs';
import { afterEach, describe, expect, it } from 'vitest';

import { SikkerUndo } from './SikkerUndo';

const lagEditorMedFokusertBlokk = () => {
  const holder = document.createElement('div');
  const redaktør = document.createElement('div');
  redaktør.className = 'codex-editor__redactor';
  holder.append(redaktør);
  const blokk = document.createElement('div');
  blokk.className = 'ce-block__content';
  const redigerbar = document.createElement('div');
  redigerbar.setAttribute('contenteditable', 'true');
  redigerbar.setAttribute('tabindex', '0');
  Object.defineProperty(redigerbar, 'contentEditable', { value: 'true' });
  redigerbar.textContent = 'Innholdet i brevet.';
  blokk.append(redigerbar);
  redaktør.append(blokk);
  document.body.append(holder);

  const editor = {
    blocks: {},
    caret: {},
    configuration: { holder, defaultBlock: 'paragraph' },
  } as unknown as EditorJS;

  return { editor, redigerbar };
};

describe('SikkerUndo', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('skal ikke kaste feil når fokusert blokk mangler markering', () => {
    const { editor, redigerbar } = lagEditorMedFokusertBlokk();
    const undo = new SikkerUndo({ editor });

    redigerbar.focus();
    document.getSelection()?.removeAllRanges();

    expect(undo.getCaretIndex(0)).toBeNull();
  });

  it('skal returnere markørposisjon når fokusert blokk har markering', () => {
    const { editor, redigerbar } = lagEditorMedFokusertBlokk();
    const undo = new SikkerUndo({ editor });

    redigerbar.focus();
    const tekstnode = redigerbar.firstChild;
    if (!tekstnode) {
      throw new Error('Mangler tekstnode');
    }
    document.getSelection()?.collapse(tekstnode, 4);

    expect(undo.getCaretIndex(0)).toBe(4);
  });
});
