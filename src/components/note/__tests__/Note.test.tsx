import {act, fireEvent, render} from '@testing-library/react';
import ReactMarkdown from 'react-markdown';
import {vi} from 'vitest';
import Note, {COLLAPSED_PREVIEW_DELAY_MS} from '../Note';
import type {Layout} from '../../../constants/layout';

// Pass-through spy, to count how often the markdown is rendered.
vi.mock('react-markdown', async importOriginal => {
  const actual = await importOriginal<typeof import('react-markdown')>();
  return {...actual, default: vi.fn(actual.default)};
});

const note = {id: '1', title: 'Title', category: null, value: 'old text'};

const renderNote = (layout: Layout, onSave = vi.fn()) => {
  const props = {
    note,
    noteCategories: [],
    onDelete: vi.fn(),
    onSave,
    onSetLayout: vi.fn(),
  };
  const view = render(<Note layout={layout} {...props} />);
  const type = (value: string) =>
    fireEvent.change(view.container.querySelector('textarea')!, {
      target: {value},
    });
  const preview = () =>
    view.container.querySelector('.markdown-body')!.textContent;
  const setLayout = (next: Layout) =>
    view.rerender(<Note layout={next} {...props} />);

  return {...view, preview, setLayout, type};
};

afterEach(() => {
  vi.useRealTimers();
});

it('renders the preview live while it is shown', () => {
  const {preview, type} = renderNote('split');

  type('new text');

  expect(preview()).toBe('new text');
});

it('defers the collapsed preview until typing pauses', () => {
  vi.useFakeTimers();
  const {preview, type} = renderNote('edit');

  type('new text');
  act(() => vi.advanceTimersByTime(COLLAPSED_PREVIEW_DELAY_MS - 1));
  expect(preview()).toBe('old text');

  act(() => vi.advanceTimersByTime(1));
  expect(preview()).toBe('new text');
});

it("doesn't re-render the collapsed preview on each keystroke", () => {
  vi.useFakeTimers();
  const {type} = renderNote('edit');
  vi.mocked(ReactMarkdown).mockClear();

  type('n');
  type('ne');
  type('new');
  expect(ReactMarkdown).not.toHaveBeenCalled();

  act(() => vi.advanceTimersByTime(COLLAPSED_PREVIEW_DELAY_MS));
  expect(ReactMarkdown).toHaveBeenCalledTimes(1);
});

it('catches the preview up as soon as it is shown again', () => {
  vi.useFakeTimers();
  const {preview, setLayout, type} = renderNote('edit');

  type('new text');
  setLayout('split');

  expect(preview()).toBe('new text');
});

it('saves checkbox toggles from the preview with the current note', () => {
  const onSave = vi.fn();
  const {container, type} = renderNote('split', onSave);

  type('- [ ] task');
  fireEvent.click(container.querySelector('.markdown-body li > div')!);

  expect(onSave).toHaveBeenCalledWith({...note, value: '- [x] task'});
});
