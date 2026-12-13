# CMS GUI

AIO-GAS-CMS ships as a working app, not a fixed one. Every surface — the spreadsheet
menu, the settings tabs, the data-entry forms, the form editor and the optional modules —
is described by data you own. This page is the map: what to edit, what it changes, and what
it looks like.

> **Rule of thumb:** you never edit the library to customise the app. You edit the
> manifest (`src-server/manifest.js`), the sheet header notes, or a module folder.

---

## 1. Custom menu

The spreadsheet menu is an **AST**, not a list of hard-coded labels. It lives in
`CMS_CONFIG_MANIFEST.MENU_SCHEMA` and is compiled by `GUIBuilder/MenuBuilder.js` on every
`onOpen`.

| Node        | Shape                                             | Result                                     |
| ----------- | ------------------------------------------------- | ------------------------------------------ |
| `item`      | `{ type, title, action }`                         | One clickable entry                        |
| `submenu`   | `{ type, title, items[] }`                        | One nested group (items recurse)           |
| `separator` | `{ type }`                                        | A horizontal rule                          |
| `dynamic`   | `{ type, condition, item }` or `isTrue`/`isFalse` | Entry that appears or changes at open time |

```js
// src-server/manifest.js — add one submenu between two existing entries
{
  type: "submenu",
  title: "🧾 Orders",
  items: [
    { type: "item", title: "➕ New Order", action: "menuTriggerShowFormsSidebar" },
    {
      type: "dynamic",
      condition: (ctx) => ctx.isEnabled("profile"),
      isTrue: { type: "item", title: "👤 Profile: on", action: "menuTriggerShowProfileModal" },
      isFalse: { type: "item", title: "👤 Profile: off", action: "menuTriggerShowProfileModal" },
    },
  ],
},
```

**`action` is the contract.** Each name is a key in `src-server/MenuTriggers.js`; the
consumer app mirrors it as a `menuTrigger<Name>()` wrapper so `google.script.run` and the
simple `onOpen` trigger can reach it.

The **📖 Read Documentation** entry opens `CMS_CONFIG_MANIFEST.DOCUMENTATION_URL` — this
site — so a deployment always points at the current docs, never at an external snippet.

> The native menu only exists inside the spreadsheet UI, so it cannot be captured from
> `npm run dev`. The screenshots below come from a live deployment.

Three states of the same menu: the top level, the `Modules` submenu whose labels are
resolved by `dynamic` nodes (`Website Profile: ON|OFF`, `Translation: ON|OFF`), and a nested
`Translation` submenu — entries recurse, so a submenu inside a submenu is just more
`items`.

![Custom menu — top level](./assets/images/custom-menu_2.png)
![Custom menu — Modules submenu, entries resolved at open time](./assets/images/custom-menu_1.png)
![Custom menu — nested Translation submenu](./assets/images/custom-menu_4.png)

---

## 2. Settings

`DEFAULT_SETTINGS` in the manifest seeds every key the app reads, and `STORAGE` names the
property/cache keys those values live under. Opening ⚙️ Settings renders the tabbed editor
(Settings page controller); each tab submits through the same `_updateData` bridge.

Every field in the built-in tabs carries the `editor` action pair: the pencil unlocks it and
the check writes **that one key** through `_updateData(key, value)` — there is no page-level
Save. The `Language` tab is the exception: it belongs to the translation module and only
mounts while that module is enabled.

![Settings — menu entry](./assets/images/custom-menu_6.png)

### Language

The translation module's tab, declared in `client.json` as `ui.settings.language`.
**Auto Translate** switches the clone-on-write engine on; **Default Language** is the
language you type in and **Translation Language** the one written to the
`{Sheet} [{lang}]` clone — together they form the direction (`id-en`). **Translatable
Columns** is a multi-select filled from the live headers; leave it empty to translate every
text column that is not on the skip list. The tab posts its own **Update**, because it is a
module surface rather than a core form.

![Settings — Language tab, source language](./assets/images/settings-language_dialog_1.png)
![Settings — Language tab, translation source](./assets/images/settings-language_dialog_2.png)

### Google

Four IDs, each pasted from its own URL bar: **Google Apps Script ID** (this project),
**Google Spreadsheet ID** (the database), **Google Form ID** (the bound form) and
**Google Drive Folder ID** (where uploads land — setup creates one when the field is
empty). They back `appsScriptId`, `spreadsheetId`, `formId` and `driveFolderId` in
`DEFAULT_SETTINGS` and are read through `lib.app.settings` on every call, so a wrong ID
fails at the call site, not when you save it.

![Settings — Google tab](./assets/images/settings-google_dialog.png)

### Developer

Platform behaviour rather than data. **Menu Title** is the text of the spreadsheet menu,
**Property Identifier** the column that identifies a row (`UUID` by default), **Max Upload
File** the count allowed per submit and **Max File Size** the per-file ceiling in MB (stored
in bytes). **Debug Mode** picks the telemetry level: `DATA` returns the diagnostics bundle
inside API responses, `INFO` logs the lifecycle only, `OFF` stays silent.

![Settings — Developer tab](./assets/images/settings-developer_dialog.png)

### Deployment

Two read-only values with one-click Copy — **CMS API Key** and **Deployment Url** — then one
panel per HTTP method: **GET** (query parameters), **POST** (`action: create`),
**UPDATE / PUT** (`action: update`) and **DELETE** (`action: delete`). Each panel shows the
endpoint, a `UrlFetchApp` snippet and the JSON body, and the endpoint string is generated
from the two values above, so redeploying only means updating them. The note under the
endpoint spells out the `action` value a POST needs.

![Settings — REST API deployment tab 1](./assets/images/settings-deployment_dialog_1.png)
![Settings — REST API deployment tab 2](./assets/images/settings-deployment_dialog_2.png)
![Settings — REST API deployment tab 3](./assets/images/settings-deployment_dialog_3.png)
![Settings — REST API deployment tab 4](./assets/images/settings-deployment_dialog_4.png)

What to customise:

- `DEFAULT_SETTINGS` — add a key, then read it from `lib.app.settings`.
- `STORAGE.APP_HEADERS` / `APP_DASHBOARD` — cache keys and TTL for the schema and charts.
- `DOCUMENTATION_URL` — the docs link used by the menu dialog.

---

## 3. Form input (sheet headers)

Row 1 of a data sheet holds one **JSON note per header**; that note is the whole field
schema. The Forms page renders it, the Editor page edits it, and the REST API validates
against it.

```json
{ "title": "Segment", "type": "select", "range": "SegmentRange", "required": true }
```

The `Forms` submenu is the entry point for both sides of the schema: **Input Data** renders
the headers as a form, **Form Editor** edits the headers themselves.

![Forms submenu — Input Data and Form Editor](./assets/images/custom-menu_3.png)
![Form Input — rendered from header notes](./assets/images/form-input_sidebar.png)

Rules worth remembering:

- `title` is the only name you author; `label`, `id` and `name` are derived
  (`ClientUtils.compileHeader`).
- `range` is behaviour: it names the **named range** that feeds a `select` / `dropdown` /
  `radio` group with its options.
- `config.view: "toggle"` renders `radio` / `checkbox` as a switch instead of the native
  control.
- `config.skipped: true` keeps the column in the sheet but drops it from the forms.

---

## 4. Form editor

The Form Editor lists every sheet, one accordion entry per field. Each entry is the field's
attribute matrix (type chooser + one control per attribute) plus two schema rows this
project adds on top of the library matrix. The matrix below is one field: the type chooser
first, then a control per attribute, with the `radio`/`checkbox` toggles grouped on one row.

![Form Editor — attribute matrix](./assets/images/form-editor_sidebar_1.png)

The **range** row is the options source for `select`, `dropdown` and `radio`:

- The input accepts a named-range name (`SegmentRange`).
- The hint under it lists the named ranges the spreadsheet already has.
- **Create** makes a named range from the field's own header cell (the column below row 1)
  and refreshes the list — no trip to the spreadsheet UI.

![Form editor — attribute matrix with the range row](./assets/images/form-editor_sidebar_2.png)

`radio` and `checkbox` also get a **view** row. It defaults to `toggle`, so a saved node
always carries `config.view: "toggle"` instead of relying on the library default.

Changing the type rebuilds the entry in place; **Update** writes the merged note back
through `_updateData("HEADERS", …)`.

---

## 5. Website Profile module

`profile` is an optional module: the sheet, the menu entry and the page only exist while it
is switched on from 🧩 Modules. The page is one tab per schema group, each with its own
form and **Update**.

Switching the module on adds its sheet, its menu entry and its page; switching it off
removes all three and leaves the stored rows untouched.

![Modules menu — Website Profile switched on](./assets/images/custom-menu_5.png)

The tabs follow the schema groups — Website Profile, Company Contact, Address — and each
one has its own **Update**, so a visitor never has to fill the whole record at once.

![Website Profile — one tab per schema group](./assets/images/profile-dialog_form_1.png)

![Website Profile — Company Contact](./assets/images/profile-dialog_form_2.png)

The Address group is a cascade picker: the stored postal code is resolved once and every
level is preselected, so a slow child level never strands its parents.

![Website Profile — address cascade](./assets/images/profile-dialog_form_3.png)

On submit the page writes both halves of every level (`province` + `provinceName`,
`city` + `cityName`, …) into the `profile` record, which is the row the landing site reads.

---

## 6. Custom module

A module is a folder under `src-modules/` with an `aio.config.json`, a server entry and an
optional client entry. It can contribute:

- **Settings tabs** — register a factory through `SettingsPageController.addTab()`;
  the factory receives the page's own builders, so a module never imports `@aio-ui`
  directly.
- **Menu entries** — declare them from the module's `MOUNT`/manifest hook.
- **Sheets** — declare tables through the same `ensureTable(schema)` contract the core uses.

```
src-modules/my-module/
├── aio.config.json      # id, label, entitlements, server/client entry points
├── Code.js              # server entry — receives the CORE container
└── client.json          # optional client UI declarations
```

Modules are gated twice: `MODULES` in the manifest says what may run, and the entitlement
record decides what is actually unlocked for this spreadsheet. See
[Module Development](./MODULE_DEVELOPMENT.MD) for the full contract.

---

## 7. Where to go next

- [Input Configuration](./INPUT_CONFIGURATION.MD) — the JSON note in full.
- [Settings Reference](./SETTINGS_REFERENCE.MD) — every setting key.
- [Module Development](./MODULE_DEVELOPMENT.MD) — building a module.
- [REST API Reference](./REST_API.MD) — the endpoints the forms feed.
