# Consumer API

Everything a spreadsheet project uses after it imports this CMS as an Apps Script library. Internal services (`DataService`, `GvizService`, `ModuleLoader`, …) are deliberately left out — they are free to change; only the names below are a contract.

> The examples assume the library is imported under the identifier `CRM`. Use whatever identifier your project registered.

---

## 1. Bootstrap

Call `initialize` once per execution, before anything else. Every later call reuses the container it creates.

```javascript
// consumer Code.js
const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const PROPS = PropertiesService.getScriptProperties();
const OAUTH_TOKEN = ScriptApp.getOAuthToken();

CRM.CORE.initialize(SPREADSHEET_ID, OAUTH_TOKEN, PROPS);
```

| Parameter            | Type                    | Meaning                                                   |
| :------------------- | :---------------------- | :-------------------------------------------------------- |
| `spreadsheetId`      | `string`                | Target spreadsheet; `null` when the library is standalone |
| `oauthToken`         | `string` (optional)     | Token used for Drive uploads                              |
| `consumerProperties` | `Properties` (optional) | Where settings live (script properties recommended)       |
| **returns**          | `ModuleLoader`          | The service container (`CORE.library()` returns it later) |

---

## 2. `CORE` methods

| Method                              | Purpose                                                                         | Returns                                        |
| :---------------------------------- | :------------------------------------------------------------------------------ | :--------------------------------------------- |
| `initialize(id, token?, props?)`    | Stand up the container for this spreadsheet                                     | `ModuleLoader`                                 |
| `library()`                         | Lazily build or reuse the container                                             | `ModuleLoader`                                 |
| `doGet(e)`                          | Web-app read endpoint — filters, sort, pagination, translation                  | `TextOutput` / `HtmlOutput`                    |
| `doPost(e)`                         | Web-app write endpoint — create, update, delete                                 | `TextOutput` / `HtmlOutput`                    |
| `onOpen(e)`                         | Build the spreadsheet menu                                                      | `void`                                         |
| `updateProperty(key, value, inval)` | Persist a setting; the headers key also rewrites column notes                   | `boolean`                                      |
| `getStoredProperties(key)`          | Read a stored setting                                                           | `object` (or empty)                            |
| `submitFormRecord(sheet, formData)` | Insert or update one record; layout-aware (`table` or `kv`); files upload first | `boolean`                                      |
| `createTable(schema)`               | Idempotently create a table from a schema and record it in `_schema`            | `{ created, sheetName, layout, tableName, … }` |
| `seedSystemTables()`                | Ensure every table in `SYSTEM_SHEETS` exists (e.g. `vars`, `profile`)           | `Array<{ sheetName, created, rows }>`          |
| `getRecord(sheetName)`              | Read one record, layout-aware (`table` → row 2, `kv` → label pairs)             | `Object`                                       |

### `createTable` schema

```javascript
CORE.createTable({
  sheetName: "Orders",
  headers: ["uuid", "timestamp", "Customer", "Total"],
  body: [["", "", "Acme", 150000]],
  options: { nativeTable: true, tableName: "OrdersTable" },
});
```

`headers` may be plain strings or header objects — the same shape the Input Configuration note uses. An existing tab is reported back untouched, so the call doubles as a safe seed on every deployment.

### Field values from a form

`submitFormRecord` accepts an object keyed by sheet header:

```javascript
CORE.submitFormRecord("Orders", {
  Customer: "Acme",
  Total: 150000,
  attachment: [{ name: "po.pdf", bytes: fileBytes, mimeType: "application/pdf" }],
});
```

---

## 3. Menu triggers

`getMenuTrigger()` returns the actions `MenuTriggers.js` maps to menu items. Each one opens the matching surface through `GuiService`:

```javascript
const menu = CRM.getMenuTrigger();
menu.RunSetup();
menu.ShowFormsSidebar();
```

| Action                    | Opens                                     |
| :------------------------ | :---------------------------------------- |
| `RunSetup`                | First-run setup sheet and configuration   |
| `ShowFormsSidebar`        | Form Input sidebar                        |
| `ShowEditorSidebar`       | Form Editor sidebar                       |
| `RefreshFormSidebar`      | Re-read headers, then reload the sidebar  |
| `ShowSettingsModal`       | Settings modal                            |
| `ShowProfileModal`        | Website Profile modal                     |
| `NativeDashboard`         | Native dashboard refresh / open           |
| `ShowDocumentationDialog` | In-app documentation dialog               |
| `ResetScriptProperties`   | Clear stored settings (with confirmation) |
| `UnhideTranslationSheets` | Show translation sheets again             |
| `HideTranslationSheets`   | Hide translation sheets                   |
| `LockTranslationSheets`   | Protect translation sheets                |
| `UnlockTranslationSheets` | Remove the protection                     |

---

## 4. RPC proxies

`google.script.run` can only call globals in the **consumer** project, not in the library. Keep one-line proxies for every call the bundled pages make:

```javascript
function getStoredProperties(k) {
  return CRM.CORE.getStoredProperties(k);
}
function updateProperty(k, v, i) {
  return CRM.CORE.updateProperty(k, v, i);
}
function submitFormRecord(s, f) {
  return CRM.CORE.submitFormRecord(s, f);
}
function getRecord(sheetName) {
  return CRM.CORE.getRecord(sheetName);
}
```

---

## 5. HTTP surface

| Request              | Action           | Notes                                                         |
| :------------------- | :--------------- | :------------------------------------------------------------ |
| `GET ?sheetName=`    | Read rows        | `page`, `limit`, `sortBy`, `order`, `lang`, any column filter |
| `POST`               | Create (default) | Body: `{ "formData": { … }, "files": [ … ] }`                 |
| `POST action=update` | Update one row   | Body: `{ "action": "update", "updates": { "uuid": … } }`      |
| `POST action=delete` | Delete one row   | Body: `{ "action": "delete", "uuid": … }`                     |

Full parameters, payloads and error codes: [REST API Reference](./REST_API.MD). Copy-paste examples: [Cheat Sheet](./CHEATSHEET.MD).

---

## See also

- [Input Configuration](./INPUT_CONFIGURATION.MD) — the `{ content, config }` header contract.
- [Settings Reference](./SETTINGS_REFERENCE.MD) — every stored setting.
- [Your Consumer App](./CONSUMER.MD) — the shell that calls these methods.
- [Deploy as Web App](./DEPLOY_APP.MD) — publish `doGet` / `doPost`.
