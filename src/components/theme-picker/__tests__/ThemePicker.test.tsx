import {fireEvent, render, screen} from '@testing-library/react';
import {THEMES} from '../../../constants/themes';
import {getSavedTheme, saveTheme} from '../../../helpers/themes';
import ThemePicker from '../ThemePicker';

afterEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
});

it('shows a swatch option for every theme', () => {
  render(<ThemePicker />);

  const group = screen.getByRole('radiogroup', {name: 'Theme'});
  const options = group.querySelectorAll('.theme-picker__option');

  expect([...options].map(option => option.textContent)).toEqual(
    THEMES.map(theme => theme.name)
  );
});

it('selects the saved theme', () => {
  saveTheme('nord');
  render(<ThemePicker />);

  expect(screen.getByRole('radio', {name: 'Nord'})).toHaveProperty(
    'checked',
    true
  );
  expect(
    screen.getByText('Nord').closest('.theme-picker__option')?.className
  ).toContain('theme-picker__option--selected');
});

it('applies and remembers the picked theme', () => {
  render(<ThemePicker />);

  fireEvent.click(screen.getByRole('radio', {name: 'Nord'}));

  expect(document.documentElement.dataset.theme).toBe('nord');
  expect(getSavedTheme()).toBe('nord');
  expect(screen.getByRole('radio', {name: 'Nord'})).toHaveProperty(
    'checked',
    true
  );
});
