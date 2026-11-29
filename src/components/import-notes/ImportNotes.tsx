import {useEffect, useState} from 'react';
import {EMPTY_CATEGORY_NAME} from '../../constants/categories';
import Markdown from '../shared/markdown/Markdown';
import type {NoteDraft} from '../../types';

type Props = {
  onNotImportingNotes: () => void;
  onSaveNote: (note: NoteDraft) => void;
};

const importNoteShape = `\`\`\`json
[
  {
    "title": "My Note About Javascript",
    "category": "Dev Notes",
    "value": "Javascript is fun!"
  },
  {
    "title": "My Note About React",
    "category": "Dev Notes",
    "value": "React is fun!"
  }
]
\`\`\`
`;

const ImportNotes = ({onNotImportingNotes, onSaveNote}: Props) => {
  const [newNotes, setNewNotes] = useState('');

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onNotImportingNotes();
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onNotImportingNotes]);

  const saveNewNote = () => {
    const errorMessage =
      'Invalid Format, please see the directions to the left.';
    let notesToImport: unknown;

    try {
      notesToImport = JSON.parse(newNotes);
    } catch {
      window.alert(errorMessage);
      return;
    }

    if (!Array.isArray(notesToImport)) {
      window.alert(errorMessage);
      return;
    }

    notesToImport.forEach((note: NoteDraft) => {
      const newNote = {
        title: note.title || 'Unset Title',
        category: note.category || EMPTY_CATEGORY_NAME,
        value: note.value || '',
      };

      onSaveNote(newNote);
    });

    window.alert('Your notes have been saved. You can close this window now.');
  };

  const renderInstructions = () => {
    return (
      <div className="scrollbar-default min-w-75 flex-1 overflow-y-auto bg-import-bg p-6 text-import-text">
        <h1 className="mb-4 font-bold">Import Notes</h1>
        <p className="my-4">
          Importing notes is simple. Just enter a JSON array like the sample
          below...
        </p>

        <Markdown value={importNoteShape} />

        <p className="my-4">
          You can paste your json array in the white space to the right. Each
          note imported will be imported as new note and assigned a new id.
        </p>

        <button className="secondary-button w-full" onClick={saveNewNote}>
          Import Notes
        </button>

        <button
          className="secondary-button w-full"
          onClick={onNotImportingNotes}
        >
          Close
        </button>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      // mousedown, not click: a text selection dragged out of the textarea
      // ends with a click on the backdrop.
      onMouseDown={e => {
        if (e.target === e.currentTarget) {
          onNotImportingNotes();
        }
      }}
    >
      <div className="absolute inset-1/10 flex">
        {renderInstructions()}
        <textarea
          className="scrollbar-default flex-2 overflow-y-auto bg-white p-5 font-mono text-neutral-800 outline-none"
          onChange={e => setNewNotes(e.target.value)}
        />
      </div>
    </div>
  );
};

export default ImportNotes;
