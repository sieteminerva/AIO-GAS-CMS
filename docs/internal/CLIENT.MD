# 🖥️ Client-Side Architecture

> ⚠️ Internal — maintainer documentation. Not part of the user guide.

## Overview

The `src-client/` directory is a **standard ES module project** built with Vite (Rolldown). It contains all the interactive UI code that runs in the browser sidebars and modals inside Google Sheets. The build pipeline transforms it into `.js.html` / `.css.html` artifacts that `HtmlService` can serve.

---

### Directory Structure

```file-structure
src-client/
  main.js # Entry point (dev/mockup mode)
  client.types.js # JSDoc contracts for every controller and schema
  mockup-data.js # Static mock data for local demo and testing
  style.css # Global styles (theme bridge for @aio-ui)
  page-forms.js # Page factory: builds FormsPageController
  page-editor.js # Page factory: builds EditorPageController
  page-settings.js # Page factory: builds SettingsPageController
  page-profile.js # Page factory: builds ProfilePageController
  pages/ # Page controllers (MVC-ish pattern)
    FormsPageController.js # Data entry form UI
    EditorPageController.js # Header attribute editor
    SettingsPageController.js # App settings (language, API, deployment)
    ProfilePageController.js # Website profile (modal)
    shared/
      BasePageController.js # Base class: wires deps, config, runtime bridges
      AioViewFactory.js # The only DOM factory, wraps @aio-ui builders
      ClientConfig.js # Layout and label config for every page and settings tab
      ClientUtils.js # compileHeader/compileHeaders, mergeObj, camelCase, toBytes
      runtime-adapter.js # Wraps google.script.run globals as Promises
  builders/ # App-specific helpers only, UI itself comes from @aio-ui
    helper.js # Utility functions (mergeInputConfig, numberToText, etc.)
```

UI components are **not** local anymore: inputs, forms, modals, tabs, accordions, headers,
code blocks and uploaders come from the `@aio-ui/*` packages (CDN at runtime, `node_modules`
for the local dev server). `AioViewFactory` instantiates them with
`new <Component>Builder().create(payload, config)`.

---

### Client Architecture Flow

```flowchart
Template[HtmlService serves a .html template] --> Shell[template/index.html shell]
Shell --> Include[include.js inlines <?!= scripts ?> and <?!= styles ?>]
Include --> CDN[@aio-ui CDN tags, version pinned in build.config.json]
Include --> Style[client/style.css.html]
Include --> PageBundle[client/page-forms.js.html or page-editor / page-settings / page-profile]
Include --> Controllers[client/Controllers/*.js.html]
PageBundle --> Factory[page-*.js factory, e.g. buildSheetsFormsPage]
Factory --> Controller[new FormsPageController deps, config]
Controller --> Base[BasePageController: runtime adapter + AioViewFactory]
Base --> Load[loadData: google.script.run or mock data in dev]
Base --> Build[AioViewFactory builds DOM from the content/config header nodes]
Build --> Builders[InputAttributeBuilder / FormBuilder / TabBuilder / ModalBuilder]
Base --> Events[bindEvents: submit listener + @aio-ui module callbacks]
Events --> Submit[handleSubmit: google.script.run.insertTable]
Submit --> Server[server runtime]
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

```sequence
sequenceDiagram
Browser->>CORE: loadData()
CORE-->>Browser: discoveryService data
Browser->>CORE: insertTable(payload)
CORE-->>Browser: saved row
Browser->>CORE: _getHeadersSchema()
CORE-->>Browser: header attributes from the document cache
Browser->>CORE: _updateData(key, value)
CORE-->>Browser: property updated
Browser->>CORE: _insertTable(payload)
CORE-->>Browser: inserted row
Browser->>CORE: _invalidateCache()
CORE-->>Browser: cache cleared
```

`ClientConfig.js.html` provides `UI_DEFAULT_CONFIG` — per-page layout and labels (never values).
`runtime-adapter.js` / `main.js` wrap every `globalThis._*` method into Promise-based deps.
