# Extension Module Development

> ⚠️ Internal — maintainer documentation. Not part of the user guide.

An extension module is a **separate Apps Script library** that plugin into the core CMS. The core never names a module: a module registers itself through `CORE.registerModule()`, and the map in `build.config.json` is what the dev server and build pipeline read.

```
src-modules/<id>/
  aio.config.json        # the module map (client + server)
  client.json            # optional: data-only client UI (generated into ClientConfig.js)
  Code.js                # GAS entry: register(core)
  <Service>.js           # module implementation
  appsscript.json
  .clasp.json
  .claspignore
```

---

## 1. `aio.config.json` — the module map

```json
{
  "id": "translation",
  "label": "Translation",
  "version": "0.1.0",
  "coreContract": "0.1.0",
  "requires": ["telemetry"],
  "provides": ["translationService"],
  "client": { "config": "client.json" },
  "server": { "entry": "Code.js", "service": "TranslationService.js" }
}
```

| Field               | Required | Meaning                                                                  |
| ------------------- | -------- | ------------------------------------------------------------------------ |
| `id`                | yes      | Must match the folder name and the `MODULES` key in the core manifest.   |
| `label` / `version` | yes      | Human name and module version.                                           |
| `client.config`     | no       | Data-only UI declaration (`client.json`). Omit for a server-only module. |
| `server.entry`      | yes      | The GAS file that exposes `register(core)`.                              |
| `server.service`    | no       | Documentation hint for the service file.                                 |

## 2. The core map — `build.config.json`

```json
"modules": {
  "translation": "src-modules/translation/aio.config.json"
}
```

This single map feeds two consumers:

- **`npm run dev`** — `.tools/vite-client-modules.ts` reads each `aio.config.json` → `client.json` and exposes it as `virtual:client-modules`. It also extends `server.fs.allow` to every module directory, so a module may live outside this project.
- **`npm run build:module <id>`** — `.tools/scripts/module.mjs` validates the map and generates the GAS client global.

Nothing else in the core changes when you add a module.

---

## 3. Client UI (`client.json`)

`client.json` uses the same `{ content, config }` schema as `src-client/pages/shared/ClientConfig.js`. It is pure data, so the dev server can inline it and the module build can turn it into a GAS global.

```json
{
  "ui": {
    "settings": {
      "language": {
        "label": "Language",
        "order": 0,
        "schema": {
          "id": "language-settings",
          "header": { "title": "Language", "subtitle": "…", "icon": "translate" },
          "config": { "submitButton": true, "createEventListener": true, "cascading": true },
          "inputs": [
            /* nodes, see ClientConfig.js */
          ]
        }
      }
    }
  }
}
```

- `ui.settings` is a map of `tabId → { label, order, schema }`.
- `schema` is a `SettingsTabContent` (`{ id?, header?, inputs?, config? }`).
- `config.optionsFrom: "translatable-columns"` asks the host to fill `content.options` from the live header schema (a renderer convention, not module logic).
- Future surfaces (`ui.forms`, `ui.editor`, …) add keys without changing the contract.

### Build output

Apps Script cannot read JSON at runtime, so `npm run build:module` writes:

```js
// AUTO-GENERATED — do not edit.
var AIO_MODULE_CLIENT_UI = {
  /* client.json */
};
```

`ClientConfig.js` is git-ignored and regenerated on every `build:module` / `gas:push:module`.

---

## 4. Server half

```js
// Code.js
function register(core) {
  return core.registerModule({
    id: "translation",
    label: "Translation",
    requires: ["telemetry"],
    client: AIO_MODULE_CLIENT_UI, // generated from client.json
    factory: function (host) {
      return new TranslationService(host);
    },
  });
}
```

The factory receives a `ModuleHost` (`app`, `config`, `telemetry`, `access`, `dataService`, `guiService`, `metadata(sheet)`, `gviz(sheet)`). Never reach into core internals — the host is the only contract.

---

## 5. Dev server

```bash
npm run dev
```

Behind the scenes the dev plugin:

1. Reads `build.config.json.modules`.
2. Resolves each `aio.config.json` → `client.config` JSON.
3. Serves it as `virtual:client-modules`, imported by `src-client/mockup-data.js`.

Enablement mirrors production: `MODULES` comes from the mock runtime, and `?no-<id>` switches a module off for the session:

```bash
npm run dev/?no-translation
```

Missing or invalid module maps are skipped with a warning — one broken module never blocks the dev server.

---

## 6. Build & deploy

```bash
npm run build:module        # validate map, generate ClientConfig.js, syntax-check every .js
npm run gas:push:module     # build:module + clasp push into the module's own project
```

Install the module by adding it as a **dependency of the AIO-GAS-CMS library** (`src-server/appsscript.json`), not of the consumer app, then list its entry in `CORE._EXTENSIONS`:

```json
// src-server/appsscript.json
"dependencies": {
  "libraries": [{ "userSymbol": "Translation", "version": "0", "libraryId": "…", "developmentMode": true }]
}
```

```js
// src-server/Code.js
_EXTENSIONS: {
  translation: function () {
    return Translation.register(CORE);
  },
},
```

During `CORE.initialize` the core reads the spreadsheet's `entitlement` metadata (`type` / `modules[]`) and registers only the extensions that document is entitled to. The consumer app depends on `CRM` alone and never names a module.
