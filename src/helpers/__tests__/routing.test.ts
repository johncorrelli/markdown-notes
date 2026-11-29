import {
  LAYOUT_EDIT,
  LAYOUT_MARKDOWN,
  LAYOUT_SPLIT,
} from '../../constants/layout';
import {buildUrl, parseRoute} from '../routing';

describe('parseRoute', () => {
  it('parses root path with defaults', () => {
    expect(parseRoute('/', '')).toEqual({
      category: null,
      isNew: false,
      noteId: null,
      search: '',
      view: LAYOUT_SPLIT,
    });
  });

  it('parses /new', () => {
    expect(parseRoute('/new', '')).toEqual({
      category: null,
      isNew: true,
      noteId: null,
      search: '',
      view: LAYOUT_SPLIT,
    });
  });

  it('parses /{note.id} with optional query params', () => {
    expect(
      parseRoute(
        '/abc-123',
        '?category=Work&search=meeting+notes&view=markdown'
      )
    ).toEqual({
      category: 'Work',
      isNew: false,
      noteId: 'abc-123',
      search: 'meeting notes',
      view: LAYOUT_MARKDOWN,
    });
  });

  it('falls back to split view for invalid ?view values', () => {
    expect(parseRoute('/abc-123', '?view=invalid').view).toBe(LAYOUT_SPLIT);
  });
});

describe('buildUrl', () => {
  it('builds root and /new URLs without default query params', () => {
    expect(
      buildUrl({
        category: null,
        isNew: false,
        noteId: null,
        search: '',
        view: LAYOUT_SPLIT,
      })
    ).toBe('/');

    expect(
      buildUrl({
        category: null,
        isNew: true,
        noteId: null,
        search: '',
        view: LAYOUT_SPLIT,
      })
    ).toBe('/new');
  });

  it('includes noteId, query params, and hash when set', () => {
    expect(
      buildUrl(
        {
          category: 'Work',
          isNew: false,
          noteId: 'note 1',
          search: 'todo',
          view: LAYOUT_EDIT,
        },
        '#access_token=xyz'
      )
    ).toBe('/note%201?category=Work&search=todo&view=edit#access_token=xyz');
  });
});
