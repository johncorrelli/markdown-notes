// @vitest-environment node
import css from '../themes.css?raw';
import {DEFAULT_THEME, THEMES} from '../../constants/themes';

const themeBlockPattern =
  /:root\[data-theme=['"]?([\w-]+)['"]?\]\s*\{([^}]+)\}/g;

const extractCustomProperties = (blockBody: string) =>
  [...blockBody.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]).sort();

it('defines exactly the themes the picker offers with matching tokens', () => {
  const blocks = [...css.matchAll(themeBlockPattern)];
  const ids = blocks.map(match => match[1]);

  expect(ids.sort()).toEqual(THEMES.map(theme => theme.id).sort());

  const defaultBlock = blocks.find(match => match[1] === DEFAULT_THEME);
  expect(defaultBlock).toBeTruthy();
  const expectedKeys = extractCustomProperties(defaultBlock![2]);

  for (const [, , body] of blocks) {
    expect(extractCustomProperties(body)).toEqual(expectedKeys);
  }
});

it('defines a swatch rule for every theme', () => {
  for (const {id} of THEMES) {
    expect(css).toContain(`.theme-picker__swatch--${id}`);
  }
});

it('applies the same default theme before one is picked', () => {
  expect(css).toMatch(
    new RegExp(`:root,\\s*:root\\[data-theme=['"]?${DEFAULT_THEME}['"]?\\]`)
  );
});
