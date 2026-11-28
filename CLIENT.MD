# 🖥️ Client-Side Architecture

## Overview

The `src-client/` directory is a **standard ES module project** built with Vite (Rolldown). It contains all the interactive UI code that runs in the browser sidebars and modals inside Google Sheets. The build pipeline transforms it into `.js.html` / `.css.html` artifacts that `HtmlService` can serve.

---

### Directory Structure

```txt
┌───────────────────────────────────────────────────────────────────────────────────────────────────────┐
|   src-client/                                                                                         |
|   ├── main.js                           ← Entry point (demo/mockup mode)                              |
|   ├── client.types.js                   ← JSDoc contracts for every controller and schema             |
|   ├── mockup-data.js                    ← Static mock data for local demo/testing                     |
|   ├── style.css                         ← Global styles (theme bridge for @aio-ui)                   |
|   │                                                                                                   |
|   ├── page-forms.js                     ← Page factory: builds FormsPageController                    |
|   ├── page-editor.js                    ← Page factory: builds EditorPageController                   |
|   ├── page-settings.js                  ← Page factory: builds SettingsPageController                 |
|   ├── page-profile.js                   ← Page factory: builds ProfilePageController                  |
|   │                                                                                                   |
|   ├── pages/                            ← Page controllers (MVC-ish pattern)                          |
|   │   ├── FormsPageController.js        ← Data entry form UI                                          |
|   │   ├── EditorPageController.js       ← Header attribute editor                                     |
|   │   ├── SettingsPageController.js     ← App settings (language, API, deployment)                    |
|   │   ├── ProfilePageController.js      ← Website profile (modal)                                     |
|   │   └── shared/                                                                                     |
|   │       ├── BasePageController.js     ← Base class: wiring deps, config, runtime bridges            |
|   │       ├── AioViewFactory.js         ← The only DOM factory — wraps @aio-ui builders               |
|   │       ├── ClientConfig.js           ← Layout/label config for every page and settings tab         |
|   │       ├── ClientUtils.js            ← compileHeader/compileHeaders, mergeObj, camelCase, toBytes  |
|   │       ├── runtime-adapter.js        ← Wraps google.script.run globals as Promises                 |
|   │       └── aio-fixes.css             ← Theme bridge: repaints @aio-ui from style.css tokens        |
|   │                                                                                                   |
|   └── builders/                         ← App-specific helpers only (UI itself comes from @aio-ui)    |
|       └── helper.js                     ← Utility functions (mergeInputConfig, numberToText, etc.)    |
└───────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

UI components are **not** local anymore: inputs, forms, modals, tabs, accordions, headers,
code blocks and uploaders come from the `@aio-ui/*` packages (CDN at runtime, `node_modules`
for the local dev server). `AioViewFactory` instantiates them with
`new <Component>Builder().create(payload, config)`.

---

### Client Architecture Flow

```
HtmlService serves a .html template
         │
         ▼
  template/index.html (shell)
         │
         ▼
  <?!= scripts ?> / <?!= styles ?> — inlined by include.js:
  • @aio-ui CDN tags (version pinned in build.config.json)
  • client/style.css.html, client/aio-fixes.css.html
  • client/page-forms.js.html (or page-editor / page-settings / page-profile)
  • client/Controllers/*.js.html
         │
         ▼
  page-*.js factory (e.g. buildSheetsFormsPage)
    └─► new FormsPageController(deps, config)
         ├─► BasePageController constructor
         │     └─► runtime adapter → wraps globalThis methods as Promises
         │     └─► new AioViewFactory(config)
         │
         ├─► loadData() → google.script.run (or mock data in dev)
         ├─► AioViewFactory builds DOM from the `{ content, config }` header nodes
         │     └─► InputAttributeBuilder.create() / FormBuilder / TabBuilder / ModalBuilder
         ├─► bindEvents() → submit listener + @aio-ui module callbacks (no jQuery plugins)
         └─► handleSubmit() → google.script.run.insertTable() → server
```

---

### Page Controllers (MVC)

| Controller                   | Page File          | Responsibility                                                                                     |
| ---------------------------- | ------------------ | -------------------------------------------------------------------------------------------------- |
| **`FormsPageController`**    | `page-forms.js`    | Loads sheet headers, renders data entry forms from schema, submits `insertTable`                   |
| **`EditorPageController`**   | `page-editor.js`   | Edits header cell notes (type, placeholder, required, range), previews form changes                |
| **`SettingsPageController`** | `page-settings.js` | Manages app settings: language, auto-translate, translatable columns, API key, deployment URL      |
| **`ProfilePageController`**  | `page-profile.js`  | Renders the website profile as a tabbed modal                                                      |
| **`BasePageController`**     | _(shared)_         | Base class: wires deps/config/viewFactory, provides loading states and the `ui` helper registry    |
| **`AioViewFactory`**         | _(shared)_         | Pure DOM factory: accordions, tabs, modals, inputs, forms, headers — no state, just build & return |

### Client ↔ Server Bridge

```
Browser (client-side)                  Google Apps Script (server-side)
─────────────────────────              ──────────────────────────────────
google.script.run                             ║
  .withSuccessHandler(fn)                     ║
  .withFailureHandler(fn)                     ║
  .loadData()                ───────────────► ║  CORE.library().discoveryService
  .insertTable()             ───────────────► ║  CORE.insertTable()
  ._getHeadersSchema()       ───────────────► ║  CORE.library().dataService.getHeaderAttributesFromDocumentCache()
  ._updateData(...)          ───────────────► ║  CORE.updateProperty()
  ._insertTable(...)         ───────────────► ║  CORE.insertTable()
  ._invalidateCache(...)     ───────────────► ║  CORE.library().setupService.cacheInvalidate()

ClientConfig.js.html provides:
  UI_DEFAULT_CONFIG — per-page layout and labels (never values)

runtime-adapter.js / main.js wrap every globalThis._* method into Promise-based deps
```
