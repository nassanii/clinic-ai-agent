import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Read VITE_* variables from the repo-root .env, next to the backend's settings.
  envDir: '..',
  server: { port: 5173 },
});
