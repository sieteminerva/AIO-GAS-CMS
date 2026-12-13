# Your Consumer App

When you copy the template you get two things: a spreadsheet (the database) and a **bound
Apps Script project**. That bound project is the _consumer_ — the only code you own. The CMS
itself is a private library it depends on, so the consumer stays two files long and never
contains domain logic.

```
your spreadsheet
└── Extensions → Apps Script
    ├── Code.js          ← you edit this
    ├── appsscript.json  ← scopes + the library dependency
    └── CMS (library)    ← installed as an Apps Script library, read-only
```

> **The library symbol matters.** The examples below call the library `CMS`. Whatever
> identifier you registered in _Project Settings → Libraries_ is the name you must use.

---

## 1. `appsscript.json`

The manifest declares the scopes and the library dependency. Add the CMS under
_Libraries_ (Script ID from the provider) and give it a symbol; nothing else is required. The
library owns the module list, the access gate and the entitlement record, so the consumer
declares no manifest of its own.

> **Pin the library version.** In _Project Settings → Libraries_ the provider's Script ID needs
> a version: choose the latest **stable version number**, not `HEAD` (Development mode). A
> production spreadsheet should never follow a moving library.

Scopes used by the app: `spreadsheets`, `script.container.ui`, `drive`,
`script.external_request` (Gviz) and `userinfo.email`.

## 2. `Code.js` — four sections, in this order

### 2.1 Initialise once, inside a guard

```javascript
const PROPS = PropertiesService.getScriptProperties();

function _spreadsheetId() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.getActive();
    return ss ? ss.getId() : null;
  } catch (e) {
    return null;
  }
}

try {
  CMS.CORE.initialize(_spreadsheetId(), null, PROPS);
} catch (e) {
  console.error("[consumer] core init failed (lazy retry on next call)");
}
```

Two rules hide in that snippet:

- **Never call `ScriptApp.getOAuthToken()` at file load.** This file also runs inside the
  simple `onOpen` trigger, where that call throws and the custom menu never attaches. The
  library resolves the token lazily, only on authorised paths.
- **Resolve the spreadsheet id defensively.** In some trigger contexts the active spreadsheet
  is briefly `null`; an unguarded `.getId()` would abort `onOpen`.

### 2.2 Expose the HTTP surface

```javascript
function doGet(e) {
  return CMS.CORE.doGet(e);
}
function doPost(e) {
  return CMS.CORE.doPost(e);
}
function onOpen(e) {
  return CMS.CORE.onOpen();
}
```

That is the entire web app. Reads, writes, the menu and the whole API live in the library.

### 2.3 Keep one proxy per call the pages make

`google.script.run` can only call globals in the **consumer** project, never inside a library.
Every RPC the bundled pages use needs a one-line proxy:

```javascript
function getStoredProperties(k) {
  return CMS.CORE.getStoredProperties(k);
}
function updateProperty(k, v, i) {
  return CMS.CORE.updateProperty(k, v, i);
}
function submitFormRecord(s, f, t) {
  return CMS.CORE.submitFormRecord(s, f, t);
}
function getRecord(sheetName) {
  return CMS.CORE.getRecord(sheetName);
}
function getNamedRanges() {
  return CMS.CORE.getNamedRanges();
}
function createNamedRange(name, sheetId, cell) {
  return CMS.CORE.createNamedRange(name, sheetId, cell);
}
```

If you add a page or a module that calls a new method, add its proxy here — the call will fail
silently otherwise.

### 2.4 Wrap the menu triggers

The library exposes a trigger object; the spreadsheet menu can only call globals, so each
action gets a wrapper. Build the trigger **lazily** — `CMS.getMenuTrigger()` touches the
spreadsheet UI, which is not available at file load in every trigger context.

```javascript
function _trigger() {
  return CMS.getMenuTrigger();
}

function menuTriggerRunSetup() {
  _trigger().RunSetup();
}
function menuTriggerShowFormsSidebar() {
  _trigger().ShowFormsSidebar();
}
function menuTriggerShowEditorSidebar() {
  _trigger().ShowEditorSidebar();
}
function menuTriggerRefreshFormSidebar() {
  _trigger().RefreshFormSidebar();
}
function menuTriggerShowSettingsModal() {
  _trigger().ShowSettingsModal();
}
```

The full action list is in the [CORE API](./API.MD#3-menu-triggers).

## 3. Rules of the consumer realm

| Rule                                                       | Why                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------- |
| Only the library symbol is named                           | Module loading, entitlement and switching live inside the library         |
| Never enable Development Mode on the library in production | `HEAD` bypasses version pinning and can ship a breaking change mid-flight |
| No manifest, no module list                                | `CMS_CONFIG_MANIFEST.MODULES` is declared by the core                     |
| No OAuth at file load                                      | `onOpen` would throw before the menu attaches                             |
| No domain logic                                            | Anything you add here cannot be reused by another spreadsheet             |
| Proxies stay one line                                      | The consumer is a shell, not a second implementation                      |

## 4. Next

1. [Deploy as Web App](./DEPLOY_APP.MD) — publish `doGet`/`doPost` and copy the URL. Until that
   deployment exists the REST endpoint does not answer; Google documents the switch in its
   [web app guide](https://developers.google.com/apps-script/guides/web).
2. [REST API Reference](./REST_API.MD) — read, filter, paginate, create, update, delete.
3. [CORE API](./API.MD) — every method the library offers the consumer.
