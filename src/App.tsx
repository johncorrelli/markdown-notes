import {useEffect, useState} from 'react';
import ImportNotes from './components/import-notes/ImportNotes';
import NoteList from './components/notes-list/NotesList';
import SidebarToggle from './components/notes-list/SidebarToggle';
import Note from './components/note/Note';
import Storage from './components/storage/Storage';
import {getNoteCategories} from './helpers/categories';
import {useAppRoute} from './helpers/routing';
import type {Note as NoteType, NoteDraft} from './types';

import './styles/app.css';

const EMPTY_NOTE_DRAFT: NoteDraft = {};

function App() {
  const [allNotes, setAllNotes] = useState<NoteType[]>([]);
  const [noteCategories, setNoteCategories] = useState<string[]>([]);
  const [isImportingNotes, setIsImportingNotes] = useState(false);
  // The sidebar drawer on screens narrower than lg; wider screens always show it.
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const {route, updateRoute} = useAppRoute();

  const onSelectNote = (id: string | null) => {
    updateRoute({isNew: false, noteId: id});
    setIsSidebarOpen(false);
  };

  const onSaveNote = async (note: NoteDraft) => {
    const savedNote = await Storage.saveNote(note);
    const notes = await Storage.getAllNotes();

    setAllNotes(notes);
    setNoteCategories(getNoteCategories(notes));

    if (route.isNew && savedNote.id) {
      updateRoute({isNew: false, noteId: savedNote.id}, {replace: true});
    }

    return savedNote;
  };

  const onCreateNote = () => {
    updateRoute({isNew: true, noteId: null});
    setIsSidebarOpen(false);
  };

  const onDeleteNote = async (note: NoteDraft) => {
    const {id} = note;

    if (id) {
      await Storage.deleteNote(id);
    }
    const newAllNotes = await Storage.getAllNotes();

    setAllNotes(newAllNotes);
    setNoteCategories(getNoteCategories(newAllNotes));
    updateRoute({isNew: false, noteId: null});
  };

  useEffect(() => {
    if (!isSidebarOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isSidebarOpen]);

  useEffect(() => {
    Storage.getAllNotes().then(notes => {
      setAllNotes(notes);
      setNoteCategories(getNoteCategories(notes));
    });
  }, []);

  const selectedNote: NoteDraft | null | undefined = route.isNew
    ? EMPTY_NOTE_DRAFT
    : route.noteId
      ? (allNotes.find(note => note.id === route.noteId) ?? null)
      : null;

  const downloadNotesUrl =
    'data:text/json;charset=utf-8,' +
    encodeURIComponent(JSON.stringify(allNotes));

  return (
    <div className="App">
      <SidebarToggle
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {isSidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <NoteList
        downloadNotesUrl={downloadNotesUrl}
        noteCategories={noteCategories}
        isOpen={isSidebarOpen}
        notes={allNotes}
        onCreateNote={onCreateNote}
        onImportNotes={() => {
          setIsImportingNotes(!isImportingNotes);
          setIsSidebarOpen(false);
        }}
        onSearchChange={search => updateRoute({search}, {replace: true})}
        onSelectCategory={category => updateRoute({category})}
        onSelectNote={onSelectNote}
        searchString={route.search}
        selectedCategory={route.category}
        selectedNoteId={selectedNote?.id}
      />

      <Note
        layout={route.view}
        note={selectedNote}
        noteCategories={noteCategories}
        onDelete={onDeleteNote}
        onSave={onSaveNote}
        onSetLayout={view => updateRoute({view})}
      />

      {isImportingNotes && (
        <ImportNotes
          onNotImportingNotes={() => setIsImportingNotes(false)}
          onSaveNote={onSaveNote}
        />
      )}
    </div>
  );
}

export default App;
