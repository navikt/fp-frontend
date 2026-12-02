import Undo from 'editorjs-undo';

// editorjs-undo kaller getSelection().getRangeAt(0) uten å sjekke rangeCount, noe som kaster
// IndexSizeError når fokusert blokk mangler markering (sett i Edge).
export class SikkerUndo extends Undo {
  override getCaretIndex(index: number): number | null {
    if (!document.getSelection()?.rangeCount) {
      return null;
    }
    return super.getCaretIndex(index);
  }
}
