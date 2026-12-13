import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Where both proxies below forward `/api`. Overridable because the port on the
// far end is uvicorn's `--port` flag and nothing kept the two in step: someone
// whose 8000 was already taken — a common enough default — got a dev server that
// started cleanly, a page that rendered, and a bare 502 on every request, with
// the only clue in this file. That is the same silent failure the proxy was
// introduced to remove, surviving on the other side of the hop.
const API_TARGET = process.env.VITE_API_TARGET || 'http://127.0.0.1:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // The licence texts of everything bundled into dist/, written beside it. React
  // is MIT and lightweight-charts is Apache-2.0: both ask that their notice go
  // with copies, and minification strips the comments that carried it (none of
  // them was left in the bundle, 2026-12-13). It matters wherever the build is
  // handed to somebody else: the demo site and the release zip.
  build: {
    license: { fileName: 'third-party-licenses.md' },
  },

  // Why the proxy: the browser then sees same-origin `/api/...` requests, so the
  // dev server never triggers CORS at all. Before this, api.js pointed straight at
  // http://localhost:8000 and backend/main.py allowed exactly two origins — if 5173
  // was taken, Vite moved to 5174 and every request was silently CORS-blocked. The
  // page rendered normally with no data and no error, which is close to unsearchable
  // for someone running this for the first time.
  //
  // strictPort turns that same collision into a loud startup failure instead: the
  // launchers open http://localhost:5173 on a fixed timer, so a dev server that
  // quietly moved elsewhere would leave the browser pointed at the wrong thing.
  //
  // The AI endpoints stream NDJSON; Vite's proxy pipes responses rather than
  // buffering them, so progressive delivery survives the hop.
  //
  // The target is 127.0.0.1 rather than localhost to pin it to IPv4, matching the
  // address uvicorn binds by default. Both resolve here; the literal just removes
  // any dependence on how a given host orders IPv6 and IPv4 for `localhost`.
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': API_TARGET },
  },

  // `npm run preview` serves the production build and needs the same hop.
  // Serving dist/ from anywhere else means bringing your own reverse proxy.
  preview: {
    proxy: { '/api': API_TARGET },
  },

  test: {
    coverage: {
      provider: 'v8',
      // `include` is the whole point. Without it only files a test imported are
      // reported, so a component nothing tests at all is not listed as 0% — it
      // is not listed. The question this measurement exists to answer is which
      // files those are, so the glob has to come from the tree, not the tests.
      include: ['src/**/*.{js,jsx}'],
      // The suites themselves, the render helper they all use, and the entry
      // point, which is three lines of createRoot and has nothing to assert.
      exclude: ['src/**/*.test.jsx', 'src/test-utils.js', 'src/main.jsx'],
      reporter: ['text-summary', 'text', 'json-summary'],
    },
  },
})
