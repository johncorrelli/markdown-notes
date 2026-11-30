// The themes in src/styles/themes.css. Keep the ids in sync with the
// :root[data-theme='...'] blocks there.
export const THEMES = [
  {id: 'new-well', name: 'New Well'},
  {id: 'nord', name: 'Nord'},
] as const;

export type Theme = (typeof THEMES)[number]['id'];

export const DEFAULT_THEME: Theme = 'new-well';
