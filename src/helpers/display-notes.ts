import Fuse, {type Expression, type IFuseOptions} from 'fuse.js';
import {EMPTY_CATEGORY_NAME} from '../constants/categories';
import type {Note} from '../types';

// Title matches rank above matches in a note's text.
const SEARCH_KEYS = [
  {name: 'title', weight: 0.7},
  {name: 'value', weight: 0.3},
] as const;

const fuseOptions: IFuseOptions<Note> = {
  keys: [...SEARCH_KEYS],
  // 0 matches only exact text and 1 matches anything; 0.2 tolerates about one
  // typo in a five-letter word.
  threshold: 0.2,
  // Match anywhere in a note, not just near the start of its title or text.
  ignoreLocation: true,
};

/** Every word in the search has to match a note's title or its text. */
const toQuery = (words: string[]): Expression => ({
  $and: words.map(word => ({
    $or: SEARCH_KEYS.map(({name}) => ({[name]: word})),
  })),
});

const byTitle = (a: Note, b: Note) => {
  const aTitle = a.title.toLowerCase();
  const bTitle = b.title.toLowerCase();

  if (aTitle < bTitle) {
    return -1;
  }
  if (aTitle > bTitle) {
    return 1;
  }
  return 0;
};

/**
 * The notes to list: those in the selected category (notes without one count
 * as EMPTY_CATEGORY_NAME), sorted by title, or by relevance when searching.
 */
export function displayNotes(
  notes: Note[],
  selectedCategory: string | null,
  searchString: string
): Note[] {
  const filteredNotes = notes
    .filter(
      note =>
        !selectedCategory ||
        (note.category || EMPTY_CATEGORY_NAME) === selectedCategory
    )
    .sort(byTitle);

  const words = searchString.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return filteredNotes;
  }

  return new Fuse(filteredNotes, fuseOptions)
    .search(toQuery(words))
    .map(result => result.item);
}
