import {fireEvent, render, screen} from '@testing-library/react';
import {vi} from 'vitest';
import CategorySelector from '../CategorySelector';

describe('CategorySelector', () => {
  it('renders the selected category and toggles the menu on click', () => {
    render(
      <CategorySelector
        blankOption="All Categories"
        categories={['Work', 'Personal', null]}
        onChange={vi.fn()}
        value={null}
      />
    );

    const trigger = screen.getByRole('button', {name: 'All Categories'});
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(trigger);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const options = screen.getAllByRole('option');
    expect(options.map(opt => opt.textContent)).toEqual([
      'All Categories',
      'Personal',
      'Work',
    ]);
  });

  it('calls onChange with the picked category and null for the blank option', () => {
    const onChange = vi.fn();
    render(
      <CategorySelector
        blankOption="All Categories"
        categories={['Work', 'Personal']}
        onChange={onChange}
        value="Work"
      />
    );

    fireEvent.click(screen.getByRole('button', {name: 'Work'}));
    fireEvent.click(screen.getByRole('option', {name: 'Personal'}));
    expect(onChange).toHaveBeenCalledWith('Personal');
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(screen.getByRole('button', {name: 'Work'}));
    fireEvent.click(screen.getByRole('option', {name: 'All Categories'}));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('supports keyboard navigation and Escape to close', () => {
    const onChange = vi.fn();
    render(
      <CategorySelector
        blankOption="All Categories"
        categories={['Work', 'Personal']}
        onChange={onChange}
        value={null}
      />
    );

    const trigger = screen.getByRole('button', {name: 'All Categories'});
    fireEvent.keyDown(trigger, {key: 'ArrowDown'});
    expect(screen.getByRole('listbox')).toBeTruthy();

    fireEvent.keyDown(trigger, {key: 'ArrowDown'});
    fireEvent.keyDown(trigger, {key: 'Enter'});
    expect(onChange).toHaveBeenCalledWith('Personal');
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeTruthy();
    fireEvent.keyDown(trigger, {key: 'Escape'});
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('closes when clicking outside', () => {
    render(
      <div>
        <CategorySelector
          categories={['Work']}
          onChange={vi.fn()}
          value="Work"
        />
        <button type="button">Outside</button>
      </div>
    );

    fireEvent.click(screen.getByRole('button', {name: 'Work'}));
    expect(screen.getByRole('listbox')).toBeTruthy();

    fireEvent.mouseDown(screen.getByRole('button', {name: 'Outside'}));
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
