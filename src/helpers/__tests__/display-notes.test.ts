import {displayNotes} from '../display-notes';
import {EMPTY_CATEGORY_NAME} from '../../constants/categories';
import type {Note} from '../../types';

const filler = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ';

const note = (
  title: string,
  value: string,
  category: string | null = 'Misc'
): Note => ({id: title, title, category, value});

const notes = [
  note('Grocery list', '- milk\n- eggs\n- bread', 'Home'),
  note('Meeting notes', 'Discussed the roadmap and hiring plan.', 'Work'),
  note('React hooks', 'useEffect cleanup, useMemo, useCallback.', 'Work'),
  note('Trip to Rome', 'Flights booked. Hotel near the Colosseum.', null),
  note(
    'Postgres tips',
    `${filler.repeat(3)}Use EXPLAIN ANALYZE to debug slow queries.`,
    'Work'
  ),
  note('Recipes', `${filler.repeat(2)}Banana bread: 3 bananas, flour, sugar.`),
];

const search = (searchString: string, category: string | null = null) =>
  displayNotes(notes, category, searchString).map(({title}) => title);

describe('displayNotes', () => {
  it('lists every note by title when not searching', () => {
    expect(search('')).toEqual([
      'Grocery list',
      'Meeting notes',
      'Postgres tips',
      'React hooks',
      'Recipes',
      'Trip to Rome',
    ]);
    expect(search('   ')).toHaveLength(notes.length);
  });

  it("doesn't match notes that only loosely resemble the search", () => {
    expect(search('rome')).toEqual(['Trip to Rome']);
    expect(search('xyz')).toEqual([]);
  });

  it('matches text anywhere in a note, not just near the start', () => {
    expect(search('explain')).toEqual(['Postgres tips']);
    expect(search('banana')).toEqual(['Recipes']);
  });

  it('tolerates a small typo', () => {
    expect(search('bananna')).toEqual(['Recipes']);
  });

  it('requires every word, matching across the title and text', () => {
    expect(search('rome hotel')).toEqual(['Trip to Rome']);
    expect(search('grocery eggs')).toEqual(['Grocery list']);
    expect(search('rome eggs')).toEqual([]);
  });

  it('ranks title matches above matches in the text', () => {
    expect(search('bread')[0]).toBe('Grocery list');
    expect(search('react')[0]).toBe('React hooks');
  });

  it('filters by category, counting notes without one as uncategorized', () => {
    expect(search('', 'Work')).toEqual([
      'Meeting notes',
      'Postgres tips',
      'React hooks',
    ]);
    expect(search('', EMPTY_CATEGORY_NAME)).toEqual(['Trip to Rome']);
    expect(search('hotel', 'Work')).toEqual([]);
  });

  it("doesn't modify the notes it's given", () => {
    const uncategorized = note('Loose', 'text', null);

    displayNotes([uncategorized], EMPTY_CATEGORY_NAME, '');

    expect(uncategorized.category).toBeNull();
  });
});
