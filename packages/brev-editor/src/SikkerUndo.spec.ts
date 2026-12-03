import type EditorJS from '@editorjs/editorjs';
import { afterEach, describe, expect, it } from 'vitest';

import { SikkerUndo } from './SikkerUndo';

const lagEditorMedFokusertBlokk = () => {
  const holder = document.createElement('div');
  holder.innerHTML = `
    <div class="codex-editor__redactor">
      <div class="ce-block__content"><div contenteditable="true" tabindex="0">Innholdet i brevet.</div></div>
    </div>`;
  document.body.appendChild(holder);

  const redigerbar = holder.querySelector<HTMLElement>('[contenteditable]');
  if (!redigerbar) {
    throw new Error('Fant ikke redigerbar blokk');
  }
  // jsdom implementerer ikke contentEditable-egenskapen
  Object.defineProperty(redigerbar, 'contentEditable', { value: 'true' });
  redigerbar.focus();

  const editor = {
    blocks: {},
    caret: {},
    configuration: { holder, defaultBlock: 'paragraph', readOnly: false },
  } as unknown as EditorJS;

  return { editor, redigerbar };
};

describe('SikkerUndo', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('skal ikke kaste feil når fokusert blokk ikke har noen markering', () => {
    const { editor } = lagEditorMedFokusertBlokk();
    const undo = new SikkerUndo({ editor });

    document.getSelection()?.removeAllRanges();

    expect(undo.getCaretIndex(0)).toBeNull();
  });

  it('skal returnere caret-posisjon når fokusert blokk har markering', () => {
    const { editor, redigerbar } = lagEditorMedFokusertBlokk();
    const undo = new SikkerUndo({ editor });

    const range = document.createRange();
    range.setStart(redigerbar.childNodes[0]!, 9);
    range.collapse(true);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);

    expect(undo.getCaretIndex(0)).toBe(9);
  });
});
