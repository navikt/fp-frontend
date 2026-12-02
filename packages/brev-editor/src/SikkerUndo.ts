import Undo from 'editorjs-undo';

export class SikkerUndo extends Undo {
  // editorjs-undo kaller getSelection().getRangeAt(0) uten å sjekke rangeCount, og kaster
  // IndexSizeError når fokusert blokk ikke har noen markering. null gir caret på slutten av blokken ved angre.
  override getCaretIndex(index: number): number | null {
    if (document.getSelection()?.rangeCount === 0) {
      return null;
    }
    return super.getCaretIndex(index);
  }
}
