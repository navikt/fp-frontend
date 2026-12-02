import type EditorJS from '@editorjs/editorjs';
import { afterEach, describe, expect, it } from 'vitest';

import { SikkerUndo } from './SikkerUndo';

const lagEditorMedFokusertBlokk = () => {
  const holder = document.createElement('div');
  holder.id = 'undo-test-editor';
  const redactor = document.createElement('div');
  redactor.className = 'codex-editor__redactor';
  holder.appendChild(redactor);
  const blokkInnhold = document.createElement('div');
  blokkInnhold.className = 'ce-block__content';
  const redigerbar = document.createElement('div');
  redigerbar.setAttribute('contenteditable', 'true');
  redigerbar.tabIndex = 0;
  // jsdom implementerer ikke contentEditable-egenskapen
  Object.defineProperty(redigerbar, 'contentEditable', { value: 'true' });
  redigerbar.textContent = 'Innholdet i brevet.';
  blokkInnhold.appendChild(redigerbar);
  redactor.appendChild(blokkInnhold);
  document.body.appendChild(holder);

  const editor = {
    blocks: {},
    caret: {},
    configuration: { holder: holder.id, defaultBlock: 'paragraph', readOnly: false },
  } as unknown as EditorJS;

  return { editor, redigerbar };
};

describe('SikkerUndo', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('skal ikke kaste feil når fokusert blokk ikke har noen markering', () => {
    const { editor, redigerbar } = lagEditorMedFokusertBlokk();
    const undo = new SikkerUndo({ editor });

    redigerbar.focus();
    document.getSelection()?.removeAllRanges();

    expect(undo.getCaretIndex(0)).toBeNull();
  });

  it('skal returnere caret-posisjon når fokusert blokk har markering', () => {
    const { editor, redigerbar } = lagEditorMedFokusertBlokk();
    const undo = new SikkerUndo({ editor });

    redigerbar.focus();
    const range = document.createRange();
    range.setStart(redigerbar.childNodes[0]!, 9);
    range.collapse(true);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);

    expect(undo.getCaretIndex(0)).toBe(9);
  });
});
