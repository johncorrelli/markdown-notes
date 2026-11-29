import {useState} from 'react';
import classNames from 'classnames';
import Input from '../shared/input/Input';
import NoteHeader from './NoteHeader';
import {
  LAYOUT_EDIT,
  LAYOUT_MARKDOWN,
  LAYOUT_SPLIT,
  type Layout,
} from '../../constants/layout';
import Markdown from '../shared/markdown/Markdown';
import {useSplitScrollSync} from './useSplitScrollSync';
import type {NoteDraft} from '../../types';

type Props = {
  layout: Layout;
  note: NoteDraft | null | undefined;
  noteCategories: Array<string | null>;
  onDelete: (note: NoteDraft) => void;
  onSave: (note: NoteDraft) => void;
  onSetLayout: (layout: Layout) => void;
};

const Note = ({
  layout,
  note,
  noteCategories,
  onDelete,
  onSave,
  onSetLayout,
}: Props) => {
  const noteValue = note && note.value;
  const [value, setValue] = useState(noteValue || '');

  // Reset the editor when a different note (or a saved value) comes in.
  // This is the "adjust state while rendering" pattern rather than an effect.
  const [prevNoteValue, setPrevNoteValue] = useState(noteValue);
  if (noteValue !== prevNoteValue) {
    setPrevNoteValue(noteValue);
    setValue(noteValue || '');
  }

  const showEdit = layout === LAYOUT_EDIT || layout === LAYOUT_SPLIT;
  const showMarkdown = layout === LAYOUT_MARKDOWN || layout === LAYOUT_SPLIT;

  // Both panes stay mounted so switching layouts can animate their widths: a
  // shown pane grows into its share of the row, a hidden one shrinks to
  // nothing and then turns invisible (which also takes it out of the tab
  // order).
  const paneClassName = (isShown: boolean) =>
    classNames(
      'min-w-0 basis-0 overflow-auto transition-all duration-300 ease-in-out motion-reduce:transition-none',
      isShown ? 'grow' : 'invisible grow-0'
    );
  const {
    editorRef,
    onCursorChange,
    onEditorScroll,
    onPreviewScroll,
    previewRef,
  } = useSplitScrollSync({
    enabled: layout === LAYOUT_SPLIT && Boolean(note),
    value,
  });

  if (!note) {
    return (
      <div className="selected-note absolute inset-y-0 right-0 left-0 flex flex-col lg:left-64" />
    );
  }

  const onDeleteNote = () => {
    onDelete(note);
  };

  const onUpdateNote = (newAttributes: NoteDraft) => {
    const newNote = {
      ...note,
      ...newAttributes,
    };

    onSave(newNote);
  };

  const onSaveNote = (nextValue: string) => {
    onUpdateNote({value: nextValue});
  };

  return (
    <div
      className={`selected-note ${layout} absolute inset-y-0 right-0 left-0 flex flex-col lg:left-64`}
    >
      <NoteHeader
        category={note.category}
        layout={layout}
        noteCategories={noteCategories}
        onDelete={onDeleteNote}
        onUpdateNote={onUpdateNote}
        onSetLayout={onSetLayout}
        title={note.title}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className={classNames(paneClassName(showEdit), 'flex bg-editor')}>
          <Input
            className="scrollbar-editor m-0 h-full w-full resize-none border-none bg-editor p-7 font-mono text-text focus:outline-none"
            keyListeners={[
              'enter',
              'meta+b',
              'meta+i',
              'meta+s',
              'shift+tab',
              'tab',
            ]}
            name="value"
            onChange={value => setValue(value)}
            onCursorChange={onCursorChange}
            onSave={value => onSaveNote(value)}
            onScroll={onEditorScroll}
            tagName="textarea"
            textareaRef={editorRef}
            value={value}
          />
        </div>

        <div
          className={classNames(
            paneClassName(showMarkdown),
            'scrollbar-default bg-preview',
            showEdit && showMarkdown && 'border-l border-divider'
          )}
          onScroll={onPreviewScroll}
          ref={previewRef}
        >
          <div className="p-7">
            <Markdown value={value} onChange={onSaveNote} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Note;
