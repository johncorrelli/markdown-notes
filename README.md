# Markdown Notes

A small markdown note-taking app. Notes are stored in the browser (IndexedDB via
[localForage](https://github.com/localForage/localForage)) and can be exported,
imported, or backed up to Dropbox.

Built with React 19, TypeScript, Vite, and Tailwind CSS.

## Getting started

Requires Node.js 22.12 or newer.

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000). The dev server stays on
port 3000 because that's the redirect URI registered for the Dropbox backup.

## Themes

Colors and fonts come from the CSS custom properties in `src/styles/themes.css`
and are exposed as Tailwind theme tokens in `src/styles/app.css`. The picker at
the bottom of the sidebar switches themes and remembers the choice in the
browser's localStorage.

| Theme    | Look                                                                                        |
| -------- | ------------------------------------------------------------------------------------------- |
| New Well | Dark moss greens from the TeamGantt app's dark mode, with a Sandstone preview. The default. |
| Nord     | The original dark look, on the [Nord](https://www.nordtheme.com) palette.                   |

Rendered markdown uses [github-markdown-css](https://github.com/sindresorhus/github-markdown-css),
colored by each theme's `--markdown-*` properties. Code highlighting uses
GitHub's colors in every theme, from the shared `--syntax-*` properties at the
top of `themes.css`.

To add a theme:

1. Copy a `:root[data-theme='...']` block and its `.theme-picker__swatch--...`
   rule in `src/styles/themes.css` and change its values. A test checks that
   every theme defines the same custom properties.
2. Register it in `THEMES` in `src/constants/themes.ts`. A test checks that the
   two lists match.
3. If it uses web fonts, load them, the way `index.html` loads Fira Mono from
   Typekit and DM Mono from Google Fonts.

## Scripts

| Command             | What it does                                                            |
| ------------------- | ----------------------------------------------------------------------- |
| `npm start`         | Run the Vite dev server with hot reload (`npm run dev` also works).     |
| `npm test`          | Run the Vitest suite in watch mode (`npx vitest run` for a single run). |
| `npm run coverage`  | Run the tests once with a coverage report.                              |
| `npm run build`     | Type-check, then build for production into `build/`.                    |
| `npm run preview`   | Serve the production build locally.                                     |
| `npm run typecheck` | Run the TypeScript compiler without emitting.                           |
| `npm run lint`      | Lint the TypeScript with ESLint.                                        |
| `npm run prettier`  | Format the TypeScript with Prettier.                                    |
