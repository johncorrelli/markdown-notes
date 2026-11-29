import {useState} from 'react';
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

import './note.scss';
import 'github-markdown-css/github-markdown-light.css';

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
    return <div className="selected-note" />;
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
    <div className={`selected-note ${layout}`}>
      <NoteHeader
        category={note.category}
        layout={layout}
        noteCategories={noteCategories}
        onDelete={onDeleteNote}
        onUpdateNote={onUpdateNote}
        onSetLayout={onSetLayout}
        title={note.title}
      />

      <div className="note-details">
        {showEdit && (
          <div className="edit-note">
            <Input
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
        )}

        {showMarkdown && (
          <div className="view-note" onScroll={onPreviewScroll} ref={previewRef}>
            <Markdown value={value} onChange={onSaveNote} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Note;
