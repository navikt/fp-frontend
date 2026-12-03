declare module '*.svg';
declare module '*.less';
declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}
declare module '@navikt/ds-css' {}

declare module 'editorjs-undo' {
  import type EditorJS from '@editorjs/editorjs';

  interface UndoConfig {
    editor: EditorJS;
    maxLength?: number;
    onUpdate?: () => void;
    config?: {
      debounceTimer?: number;
      shortcuts?: {
        undo?: string;
        redo?: string;
      };
    };
  }

  // eslint-disable-next-line import/no-default-export
  export default class Undo {
    constructor(options: UndoConfig);
    initialize?(initialData: unknown): void;
    getCaretIndex(index: number): number | null;
  }
}
