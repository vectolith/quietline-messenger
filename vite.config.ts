import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// matrix-js-sdk's crypto layer (Rust-compiled to WASM) needs these
// cross-origin isolation headers to use SharedArrayBuffer in the browser.
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
});
