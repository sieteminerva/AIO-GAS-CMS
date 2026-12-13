# How It Works

> ⚠️ Internal — maintainer documentation. Not part of the user guide.

One spreadsheet, one Apps Script project, two runtimes. This page walks the path a request takes in six parts; the deep dives live in [Server](./SERVER.MD), [Client](./CLIENT.MD) and [Build System](./BUILD.MD).

```flowchart
Sheet[Google Sheet: data + headers as the schema]
Sheet -->|sheet id, notes, props| Server[Server runtime: src-server]
Server -->|bound Apps Script library| App[AppLoader: spreadsheet, properties, cache]
App -->|lazy accessors| Modules[ModuleLoader: data, gviz, upload, translation, setup, gui]
Modules --> Services[Services: schema read-write, Gviz query, Drive upload, setup]
Services --> Menu[MenuTriggers onOpen: sidebar or modal]
Menu -->|template/index.html + include.js| Client[Client runtime: src-client, Vite bundle]
Client --> Page[page-*.js factory]
Page --> Controller[Page controller + BasePageController]
Controller --> View[AioViewFactory]
View --> UI[@aio-ui builders]
Controller -->|google.script.run, Promise-wrapped runtime bridge| Services
```

---

## 1. The spreadsheet is the schema

There is no migration file and no model layer. **Row 1 of every sheet is the schema.** Each column's note holds one JSON object describing the field as `{ content, config }`:

- `content` — identity: title, name, text, value, choices.
- `config` — behaviour: type, range, validation, options.

`DataService` compiles those notes into the header schema the API and the forms share. Add a column, write its note, and the field exists everywhere. A hidden `_schema` sheet records every table built by `createTable`, which is what makes re-running setup idempotent.

---

## 2. The server runtime

`src-server/` ships as a bound Apps Script library. It boots one container per spreadsheet and keeps everything lazy:

- **`AppLoader`** resolves the spreadsheet, script properties and the translation sheet.
- **`ModuleLoader`** owns lazy accessors (`dataService`, `gvizService`, `uploadService`, `translationService`, `setupService`, `telemetry`, `guiService`, `dashboardBuilderService`) so a page pays only for what it touches.
- **Services** hold the behaviour: schema read/write, Gviz query building, Drive uploads, setup and migrations.
- **`MenuTriggers`** is the only thing the user clicks: `onOpen` builds the menu; each item opens a sidebar or a modal.
- **`include.js`** is generated at build time — it inlines the page bundles and the pinned `@aio-ui` CDN tags.

The consumer project stays tiny: it calls `CORE.initialize`, exposes `doGet`/`doPost`/`onOpen` and the RPC proxies. See [Consumer API](./API.MD).

---

## 3. The client runtime

`src-client/` is the browser half, built by Vite into `*.js.html` files that the server inlines:

- **`page-*.js`** are factories: they inject dependencies (runtime bridge, config) and instantiate one controller.
- **Controllers** (`pages/*PageController.js`) own state and the lifecycle `loadData → prepareTemplate → bindEvents → submit`.
- **`AioViewFactory`** is the only place DOM is created, through `@aio-ui` builders — no markup strings, no jQuery.
- **`ClientConfig.js` / `client.types.js`** author layout and labels; values arrive per render from storage, never from config.

---

## 4. The bridge between them

Two rules keep the halves decoupled:

1. **`google.script.run` is the only transport.** `main.js` wraps every `_*` global as a Promise, so a controller awaits instead of nesting callbacks.
2. **The page payload is self-contained.** `include.js` comes before the page bundle; the CDN script must come before both.

No REST call is made from inside the spreadsheet UI — the web app endpoints (`doGet`/`doPost`) exist for external consumers, not for the sidebar.

---

## 5. The shared contract

| Rule                  | Meaning                                                                                                                            |
| :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| `{ content, config }` | The one field node shape, shared by the note reader, the API payload and the form builder (`iFieldNode` / `iAppsScriptFieldNode`). |
| `content.name`        | Data is addressed by the camelCase of the title — same key in the sheet, the API JSON and the form payload.                        |
| Headers are schema    | Derived at runtime (`config.sheet`, `config.cell`, `content.options`, `content.id`) — never authored by hand.                      |
| No shape adapters     | If a shape does not fit, fix the producer, not the consumer.                                                                       |

Details: [Input Configuration](./INPUT_CONFIGURATION.MD).

---

## 6. Build and ship

`npm run build` runs `vite build --mode gas:ts:multi`. The Apps Script build plugin writes `*.js.html` / `*.css.html` into `src-server/client/` and regenerates `include.js`. Push the library and the consumer project, then open the spreadsheet — the menu is already there.

Deployment steps: [Build System](./BUILD.MD) and [Deploy as Web App](./DEPLOY_APP.MD).
