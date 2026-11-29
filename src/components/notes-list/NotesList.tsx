import type {FuseOptionKey} from 'fuse.js';
import classNames from 'classnames';
import CategorySelector from '../category-selector/CategorySelector';
import NoteCategory from './NoteCategory';
import {displayNotes} from '../../helpers/display-notes';
import {getNoteCategories, getNotesByCategory} from '../../helpers/categories';
import DropboxBackup from '../dropbox-backup/DropboxBackup';
import ThemePicker from '../theme-picker/ThemePicker';
import type {Note} from '../../types';

type Props = {
  downloadNotesUrl: string;
  /** Whether the drawer is open on screens narrower than lg. */
  isOpen: boolean;
  noteCategories: Array<string | null>;
  notes: Note[];
  onCreateNote: () => void;
  onImportNotes: () => void;
  onSearchChange: (search: string) => void;
  onSelectCategory: (category: string | null) => void;
  onSelectNote: (id: string) => void;
  searchString: string;
  selectedCategory: string | null;
  selectedNoteId: string | null | undefined;
};

const searchKeys: FuseOptionKey<Note>[] = [
  {name: 'title', weight: 0.7},
  {name: 'value', weight: 0.3},
];

const NotesList = ({
  downloadNotesUrl,
  isOpen,
  noteCategories,
  notes,
  onCreateNote,
  onImportNotes,
  onSearchChange,
  onSelectCategory,
  onSelectNote,
  searchString,
  selectedCategory,
  selectedNoteId,
}: Props) => {
  const filteredNotes = displayNotes(
    notes,
    selectedCategory,
    searchString,
    searchKeys
  );

  const filteredNoteCategories = getNoteCategories(filteredNotes);

  return (
    <div
      className={classNames(
        'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar transition-all duration-200 after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-divider',
        // Below lg the sidebar is a drawer, off-screen (and out of the tab
        // order) until opened.
        !isOpen && 'max-lg:invisible max-lg:-translate-x-full'
      )}
      id="sidebar"
    >
      <div className="shrink-0">
        <input
          className="block w-full cursor-pointer border-none bg-btn py-4 text-center font-bold text-btn-text hover:bg-btn-hover"
          onClick={onCreateNote}
          type="button"
          value="Create Note"
        />

        <div className="flex flex-col gap-4 p-4">
          <CategorySelector
            blankOption="All Categories"
            categories={noteCategories}
            onChange={selected => onSelectCategory(selected)}
            value={selectedCategory}
            variant="sidebar"
          />

          <input
            className="block w-full border-none bg-white px-2 py-1 text-neutral-800 outline-none placeholder:text-neutral-500"
            name="searchString"
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Enter search..."
            value={searchString}
          />
        </div>
      </div>

      <div className="scrollbar-sidebar min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        {filteredNoteCategories.map((category, index) => {
          return (
            <NoteCategory
              category={category}
              key={index}
              notes={getNotesByCategory(filteredNotes, category)}
              onSelectNote={noteId => onSelectNote(noteId)}
              selectedNoteId={selectedNoteId}
            />
          );
        })}
      </div>

      <div className="shrink-0 pt-4 pb-2 text-center">
        <ThemePicker />
        <button className="secondary-button" onClick={onImportNotes}>
          Import
        </button>
        <a
          className="secondary-button inline-block"
          download="markdown-notes.json"
          href={downloadNotesUrl}
        >
          Export
        </a>
        <DropboxBackup notes={notes} />
      </div>
    </div>
  );
};

export default NotesList;
