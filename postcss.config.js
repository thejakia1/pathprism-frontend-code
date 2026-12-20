import { fileURLToPath } from 'node:url'

// Resolve the Tailwind config relative to this file, not the process cwd,
// so custom tokens (bg-canvas, text-ink, ...) load no matter where Vite starts.
export default {
  plugins: {
    tailwindcss: { config: fileURLToPath(new URL('./tailwind.config.js', import.meta.url)) },
    autoprefixer: {},
  },
}
