// The themes in src/styles/themes. Keep the ids in sync with $themes in
// src/styles/themes/_index.scss.
export const THEMES = [
  {id: 'new-well', name: 'New Well'},
  {id: 'nord', name: 'Nord'},
] as const;

export type Theme = (typeof THEMES)[number]['id'];

export const DEFAULT_THEME: Theme = 'new-well';
