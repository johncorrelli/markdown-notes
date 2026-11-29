import {fireEvent, render, screen} from '@testing-library/react';
import App from './App';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

it('renders without crashing', () => {
  render(<App />);

  expect(screen.getByDisplayValue('Create Note')).toBeTruthy();
});

it('routes /new and syncs ?category, ?search, and ?view query params', () => {
  window.history.replaceState(
    null,
    '',
    '/new?category=Work&search=plan&view=markdown'
  );

  render(<App />);

  expect(screen.getByPlaceholderText('Set Title')).toBeTruthy();
  expect(screen.getByPlaceholderText('Enter search...')).toHaveProperty(
    'value',
    'plan'
  );
  expect(document.querySelector('.selected-note.markdown')).toBeTruthy();

  fireEvent.change(screen.getByPlaceholderText('Enter search...'), {
    target: {value: 'roadmap'},
  });
  expect(window.location.search).toBe(
    '?category=Work&search=roadmap&view=markdown'
  );

  fireEvent.click(screen.getByTitle('edit'));
  expect(window.location.search).toBe(
    '?category=Work&search=roadmap&view=edit'
  );
});

it('navigates to /new when clicking Create Note', () => {
  render(<App />);

  fireEvent.click(screen.getByDisplayValue('Create Note'));

  expect(window.location.pathname).toBe('/new');
  expect(screen.getByPlaceholderText('Set Title')).toBeTruthy();
});

describe('sidebar drawer (below lg)', () => {
  const getToggle = () => screen.getByRole('button', {name: 'Show notes'});
  const isOpen = () =>
    !document.getElementById('sidebar')!.className.includes('max-lg:invisible');

  it('opens from the hamburger and closes on Escape', () => {
    render(<App />);

    expect(isOpen()).toBe(false);
    expect(getToggle().getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(getToggle());
    expect(isOpen()).toBe(true);
    expect(getToggle().getAttribute('aria-expanded')).toBe('true');

    fireEvent.keyDown(window, {key: 'Escape'});
    expect(isOpen()).toBe(false);
  });

  it('closes on a backdrop click', () => {
    render(<App />);

    fireEvent.click(getToggle());
    fireEvent.click(document.querySelector('.bg-black\\/50')!);

    expect(isOpen()).toBe(false);
  });

  it('closes after creating a note', () => {
    render(<App />);

    fireEvent.click(getToggle());
    fireEvent.click(screen.getByDisplayValue('Create Note'));

    expect(isOpen()).toBe(false);
  });
});
