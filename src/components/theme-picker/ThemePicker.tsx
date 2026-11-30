import {useState} from 'react';
import classNames from 'classnames';
import {THEMES, type Theme} from '../../constants/themes';
import {applyTheme, getSavedTheme, saveTheme} from '../../helpers/themes';

/** One swatch button per theme. Each wraps a radio input for keyboard support. */
const ThemePicker = () => {
  const [theme, setTheme] = useState(getSavedTheme);

  const pickTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  };

  return (
    <div aria-label="Theme" className="mx-4 mb-4 flex gap-2" role="radiogroup">
      {THEMES.map(({id: themeId, name}) => {
        const isSelected = themeId === theme;
        return (
          <label
            className={classNames(
              'theme-picker__option relative inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-sm border px-2 py-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-btn',
              isSelected
                ? 'theme-picker__option--selected border-btn bg-btn text-btn-text'
                : 'border-secondary-btn text-text hover:bg-secondary-btn hover:text-secondary-btn-text'
            )}
            key={themeId}
          >
            <input
              checked={isSelected}
              className="pointer-events-none absolute m-0 h-px w-px opacity-0"
              name="theme"
              onChange={() => pickTheme(themeId)}
              type="radio"
              value={themeId}
            />
            <span
              aria-hidden="true"
              className={`theme-picker__swatch--${themeId} box-content h-3 w-3 shrink-0 rounded-xs border border-white/30`}
            />
            <span>{name}</span>
          </label>
        );
      })}
    </div>
  );
};

export default ThemePicker;
