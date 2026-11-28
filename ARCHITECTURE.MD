# Architecture

One spreadsheet, one Apps Script project, two runtimes.

```
Google Sheet (data + headers as schema)
        │  sheet id / notes / props
        ▼
Server runtime  src-server/  ── bound Apps Script library ──┐
  AppLoader → ModuleLoader → Services (Data, Gviz, Upload…)  │
  MenuTriggers (onOpen) → HtmlService sidebar / modal         │
        │  template/index.html + include.js                  │
        ▼                                                     │
Client runtime  src-client/  (Vite bundle → *.js.html)        │
  page-*.js → *PageController → AioViewFactory → @aio-ui      │
        │  google.script.run  (Promise-wrapped runtime bridge)│
        └─────────────────────────────────────────────────────┘
```

## Server (`src-server/`)

- **`AppLoader`** boots one container per spreadsheet: spreadsheet handle, script
  properties, translation sheet detection.
- **`ModuleLoader`** owns lazy accessors — `dataService`, `gvizService`,
  `uploadService`, `translationService`, `setupService`, `telemetry`,
  `guiService`, `dashboardBuilderService` — so a page pays only for what it touches.
- **Services** hold the behaviour: schema read/write (`DataService`), query building
  (`GvizService`), Drive uploads (`UploadService`), setup/migration (`SetupService`).
- **`MenuTriggers`** is the only entry the user clicks: `onOpen` builds the menu, each
  item opens a sidebar or a modal.
- **`include.js`** is generated at build time: it inlines the page bundles and the CDN
  tags (`@aio-ui` from jsDelivr, version pinned in `build.config.json`).

## Client (`src-client/`)

- **`page-*.js`** are factories: they inject dependencies (runtime bridge, config) and
  instantiate one controller.
- **Controllers** (`pages/*PageController.js`) own state and the lifecycle
  `loadData → prepareTemplate → bindEvents → submit`. `BasePageController` wires the
  deps, the config and the view factory.
- **`AioViewFactory`** is the only place DOM is created — via `@aio-ui` builders
  (`InputAttributeBuilder`, `FormBuilder`, `ModalBuilder`, `TabBuilder`,
  `AccordionBuilder`, `HeaderBuilder`). No markup strings, no jQuery.
- **`ClientConfig.js` / `client.types.js`** author layout and labels; values arrive per
  render from storage, never from config.

## The contract between them

1. **Headers are the schema.** Row 1 notes hold one flat JSON object per column; see
   [Input Configuration](./INPUT_CONFIGURATION.MD).
2. **`{ content, config }`** is the one field node shape, shared by the note reader, the
   API payload and the form builder (`iFieldNode` / `iAppsScriptFieldNode`).
3. **`google.script.run`** is the only transport; `main.js` wraps every `_*` global as a
   Promise so a controller awaits instead of nesting callbacks.
4. **Data is addressed by `content.name`** (camelCase of the title) — the same key in
   the sheet, the API JSON and the form payload.

## Build

`npm run build` → `vite build --mode gas:ts:multi` → `.tools/apps-script-build-plugin`
writes `*.js.html` / `*.css.html` into `src-server/client/` and regenerates `include.js`.
Deployment details: [Build System](./BUILD.MD), [Deployment](./DEPLOYMENT.MD).
