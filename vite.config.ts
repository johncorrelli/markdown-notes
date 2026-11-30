import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vitest/config';

export default defineConfig({
  plugins: [tailwindcss(), react()],
  // Port 3000 matches the redirect URI registered for the Dropbox app.
  server: {port: 3000},
  preview: {port: 3000},
  build: {outDir: 'build'},
  test: {
    environment: 'jsdom',
    globals: true,
    // Vitest stubs CSS imports (even ?raw) to '' unless included here; the
    // theme tests read themes.css.
    css: {include: [/themes\.css/]},
  },
});
