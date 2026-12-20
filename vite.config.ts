import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    // Cargo locks build artifacts on Windows. Tauri watches Rust sources itself.
    watch: { ignored: ['**/src-tauri/**'] },
  },
})
