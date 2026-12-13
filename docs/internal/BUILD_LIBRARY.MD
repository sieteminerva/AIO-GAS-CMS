# Building the Library

> ⚠️ Internal — maintainer documentation. Not part of the user guide.

How to work on the core, build it and push it to the Apps Script library that consumers
depend on. The pipeline itself is documented in [Build System](./BUILD.MD); this page is the
loop you run.

---

## 1. Prerequisites

- Node.js and npm
- [clasp](https://github.com/google/clasp): `npm install -g @google/clasp`
- Access to the Apps Script project that holds the library (and the consumer project)

## 2. First-time link

```bash
git clone {repo-url}
cd aio-gas-cms
npm install
clasp login
clasp clone {scriptId} --rootDir src-server
```

> Cloning the existing server code gives clasp the project identity it needs to push to.

## 3. The loop

```bash
npm run dev                 # Vite dev server, mock bridge, hot reload
npm run typecheck           # client + server + ts + module
npm run build               # vite build --mode gas:ts:multi
npm run build:gas:multi     # plain-JS variant
clasp push                  # upload src-server/ to the library project
```

`npm run dev` runs against `src-client/mockup-data.js`; the browser never needs a deployed
backend. Build artifacts land in `src-server/client/**` and `src-server/include.js` — both are
generated, never edited by hand.

## 4. Modules

```bash
npm run build:module                    # validates the module map, generates the Global client
npm run gas:push:module                 # build + clasp push for the translation module
```

Every module is its own Apps Script library with its own `.clasp.json`; the core only keeps
the map in `build.config.json` and the registry through which a module registers itself.

## 5. Publishing docs

The published site is the `wiki/` subtree:

```bash
git subtree split --prefix wiki -b wiki-publish
git push --force origin wiki-publish:main
git branch -D wiki-publish
```

`origin/main` is the documentation site only. Anything left inside `wiki/` ships, including
`wiki/docs/internal/` — the internal folder is detachable, not hidden.

## 6. When the loop breaks

| Symptom                    | Fix                                                                     |
| -------------------------- | ----------------------------------------------------------------------- |
| `npm run build` fails      | `npm install`, then check `build.config.json` paths and `files` entries |
| `clasp push` auth error    | `clasp login`, verify `.clasp.json` Script ID                           |
| "Script not found" on push | Re-clone with the Script ID from Project Settings                       |
| Sidebar blank after push   | Rebuild, push again, reload the spreadsheet (stale `.js.html`)          |
| Metadata counters stale    | Developer-metadata quota; Properties persistence no longer blocks on it |

## See also

- [Build System](./BUILD.MD) — the Vite plugin, modes and output layout.
- [Server](./SERVER.MD) — what the pushed files actually run.
- [Module Development](./MODULE_DEVELOPMENT.MD) — writing an extension library.
