import {useState} from 'react';
import classNames from 'classnames';
import {THEMES, type Theme} from '../../constants/themes';
import {applyTheme, getSavedTheme, saveTheme} from '../../helpers/themes';
import './theme-picker.scss';

/** One swatch button per theme. Each wraps a radio input for keyboard support. */
const ThemePicker = () => {
  const [theme, setTheme] = useState(getSavedTheme);

  const pickTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  };

  return (
    <div aria-label="Theme" className="theme-picker" role="radiogroup">
      {THEMES.map(({id: themeId, name}) => (
        <label
          className={classNames('theme-picker__option', {
            'theme-picker__option--selected': themeId === theme,
          })}
          key={themeId}
        >
          <input
            checked={themeId === theme}
            name="theme"
            onChange={() => pickTheme(themeId)}
            type="radio"
            value={themeId}
          />
          <span
            aria-hidden="true"
            className={`theme-picker__swatch theme-picker__swatch--${themeId}`}
          />
          <span>{name}</span>
        </label>
      ))}
    </div>
  );
};

export default ThemePicker;
