# Docker, hosting and development

Running this in a container, on your own computer or somewhere public, and the two things about
the dev loop that are easy to get wrong. Split out of the README on 2026-08-28.

[← back to the README](../README.md)

---

## The full app in Docker, on your own computer

With Docker installed you need neither Python nor Node, and nothing to download first. Build the
image, which takes a few minutes the first time:

```bash
docker build -t auditable-valuation https://github.com/Gerald-ger/auditable-valuation.git
```

Then start it, and open http://127.0.0.1:8000. This is one line, so it pastes into PowerShell,
Command Prompt and a macOS or Linux terminal alike:

```bash
docker run -d --name auditable-valuation -p 127.0.0.1:8000:7860 -e DEMO_MODE=0 -v auditable-valuation-data:/home/app/src/backend/data auditable-valuation
```

| Part | What it does |
|---|---|
| `-e DEMO_MODE=0` | Live data for any US or Hong Kong ticker. Without it the image serves the eight-company demo. |
| `-p 127.0.0.1:8000:7860` | Only this computer can open it. **Keep the `127.0.0.1`:** `-p 8000:7860` would offer it to everyone on your network, and the app has no login. Live data is also for personal use only ([why](data-sources-review.md)). |
| `-v auditable-valuation-data:…` | Keeps your positions, alerts, drawings and score history in a Docker volume. Without it they go when the container does. |

**Day to day:** `docker stop auditable-valuation` and `docker start auditable-valuation`.

**To update:** build again with `--no-cache` added, run `docker rm -f auditable-valuation`, then
the same `docker run`. Your data stays in the volume. `docker volume rm auditable-valuation-data`
is the command that deletes it.

**Two things differ from an ordinary install:**
- **The AI explanations are unavailable.** The app looks for Ollama on its own machine, and
  inside a container that is the container.
- **Give an FMP key as a setting**, by adding `-e FMP_API_KEY=your-key` to `docker run`. A key
  saved on the API Key tab is written inside the container, outside the volume, and is gone
  after an update.

## Hosting it

`docker run -p 7860:7860 auditable-valuation`, with nothing else set, serves the whole app — API
and UI — from **one process on one port**, with `DEMO_MODE=1` baked in.

That flag is what makes it safe to expose. The eight committed fixtures answer every request,
no credential is read, and nothing reaches a data vendor: serving *live* yfinance data from a
public host is an unresolved licensing question, recorded in
[docs/data-sources-review.md](data-sources-review.md) §3, and this image never asks it.

The backend serves `frontend/dist` itself when that directory exists, mounted after every
route. Nothing else was needed, because [frontend/src/api.js](../frontend/src/api.js) already
requests a relative `/api` — so a single-origin deployment has no second origin and no CORS
handshake at all. In development the directory does not exist and Vite serves the UI instead,
so the mount is simply absent.

**One caveat if you put it on the public internet.** This app is local-first and has no notion
of a session, so every visitor shares one database — anything saved in **Portfolio** is visible
to everyone on that instance until it restarts. `deploy/huggingface/` carries the two files a
Hugging Face Space needs, and says so on the page itself — **note that Hugging Face gated
Docker Spaces behind PRO in 2026**, so those two files are for a paid account. The `Dockerfile`
at the root needs no particular host; anything that builds a container will run it.

The public demo is this image, built by Render on each push to main. There is no Docker on the
machine this is developed on, so [container.yml](../.github/workflows/container.yml) builds it
and runs both modes whenever something it is made from changes.

## Cutting a release

The zip on the Releases page is the committed source plus a built `frontend/dist`, put together
by [deploy/package_release.py](../deploy/package_release.py), so a reader installs it with
Python alone. To publish a version:

1. Set `version` in `pyproject.toml`, and write `docs/releases/v<version>.md`, which becomes the
   text on the release page. A test fails while the version has no such file.
2. Merge to main, then push the tag from there: `git tag v0.2.0 && git push origin v0.2.0`.
3. [release.yml](../.github/workflows/release.yml) refuses a tag that disagrees with
   `pyproject.toml`. It then builds the zip, installs it on Windows, macOS and Linux with Node
   blocked, starts each one in demo mode, and leaves a **draft** release with the zip attached.
4. Read the draft on GitHub and publish it.

`python deploy/package_release.py` builds the same zip locally into `release/`, after `npm ci`
in `frontend/`. It refuses to run while the working tree differs from the commit, because the
page in the zip would then not be the one its source describes.

## Adding or changing interface text

The English sentence is written in the component and is also the key to its translation:
`t('Set alert')`, or `rich('Press <b>Alert</b>.')` when it carries markup. The Traditional Chinese
goes in [zh-Hant.js](../frontend/src/zh-Hant.js). `i18n.test.js` reads the calls out of the source
and fails on a sentence with no translation, a translation nothing uses, and one whose values,
markup or figures differ from the English. How to write the calls is at the top of
[i18n.js](../frontend/src/i18n.js).

A short word the **backend** sends (a pillar, a metric, a tier, a flag, a valuation method) is
listed in [names.js](../frontend/src/names.js) and shown through `term()`. `names.test.js` reads
the Python: adding or renaming one of those words there fails it until the list and the
translation follow.

A whole **sentence** the backend sends (why a model refuses, a note, an error) stays in English in
the API. [sentences.js](../frontend/src/sentences.js) lists each one as a template,
`WACC ({rate}) must exceed terminal growth ({growth}).`, and `said()` recognises it, lifts the
values out and fills the Chinese. Two things follow when writing one in Python:

- Write it whole. A phrase dropped into the middle of a sentence cannot be translated, so a
  sentence with two forms is two f-strings. Two sentences one after the other are fine.
- `backend/tests/test_sentences.py` reads both files. A new or reworded sentence fails it until
  `sentences.js` follows, and one no page can show goes in that test's `NOT_SHOWN`.

## Development server

Both modes, not just the one above.

**The dev server owns port 5173 and will not move.** Vite is configured with `strictPort`, so a
port collision fails loudly at startup rather than sliding to 5174 — which used to leave the page
rendering normally with no data and no error, because the backend's CORS list named 5173 only.
The browser now talks to `/api` on its own origin and Vite proxies that to port 8000, so CORS is
not involved in development at all. Serving `dist/` from anywhere other than `npm run preview`
means supplying your own reverse proxy for `/api`.

**The backend does not hot-reload — restart it after changing any `backend/*.py`.** Vite
handles the frontend, so a JSX edit appears immediately and a Python edit does not, which is
the asymmetry that makes this easy to forget. The symptom is silence rather than an error: a
field added after the server booted is simply absent from responses, and a panel that reads
it renders nothing, which looks exactly like a feature that was never built.

`--reload` is **not** recommended here. Tried 2026-08-14: WatchFiles logged
`detected changes in 'backend\main.py'. Reloading...`, the replacement worker never started,
and the old process kept serving — with the log claiming it had reloaded. It also leaves an
orphaned child holding port 8000 after the parent dies, so the next start fails with
`WinError 10048` and the port has to be freed by hand.

Instead the app tells you. `GET /api/health` returns `source_changed_since_start`, a digest of
`backend/*.py` captured at import and re-checked per call, and the page shows a banner when it
flips. The digest reads text rather than bytes so a line-ending change — `git checkout` on this
repo rewrites LF as CRLF — does not raise a false alarm.
