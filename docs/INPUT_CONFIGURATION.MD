# Input Configuration

Every header in row 1 of a data sheet carries a **JSON note**. That note is the whole
input schema: it says what the field is (`content`) and how it behaves (`config`). The
Forms page, the Editor page and the REST API all read the same note.

> **One property names the field.** A note authors a single human word — `title` (or the
> older `label`) — and the pipeline derives the three identifiers from it:
> `label = title`, `id = kebab-case(label)`, `name = camelCase(id)`. You never write
> `id` or `name` in a note; if you do, they are dropped on the next write-back.

---

## 1. How A Note Travels

```
Sheet header cell note (flat JSON)
  {"title":"Website Address","type":"text","placeholder":"https://…"}
        │  DataService.getHeaderAttributes()          → adds hosting metadata
        ▼
Flat authored props + derived keys
  { title, type, …, sheet, cell, hasTranslation, skipped, options? }
        │  ClientUtils.compileHeader()                → splits into two blocks
        ▼
Runtime field node  { content, config }             → iFieldNode / iAppsScriptFieldNode
        │  InputAttributeBuilder.create(headers)     → @aio-ui/input field instances
        ▼
DOM form (Forms page) · editor preview (Editor page) · JSON (REST API)
```

**Write-back is flat.** `DataService.setInputConfigNote()` flattens `{ content, config }`,
deletes derived keys (`id`, `name`, `sheet`, `cell`, `skipped`, `hasTranslation`), renames
`label` back to `title`, and stores the note as one readable object.

### 1.1 Derived identifiers (single source of truth)

`ClientUtils.compileHeader()` in `src-client/pages/shared/ClientUtils.js` is the **only**
place these three are produced.

| Authored             | Derived | Rule                             | `"Website Address"` |
| -------------------- | ------- | -------------------------------- | ------------------- |
| `title` (or `label`) | `label` | used as-is                       | `Website Address`   |
| `label`              | `id`    | trim → spaces to `-` → lowercase | `website-address`   |
| `id`                 | `name`  | camelCase                        | `websiteAddress`    |

- `name` is the submitted key, the settings key and the shared name of a radio/checkbox
  group, so **it must be unique per sheet** — `compileHeaders()` throws on a duplicate.
- A header with `config.skipped === true` is dropped from the schema entirely (it still
  exists as a column and still travels in `data`).
- Re-running the compiler on an already compiled node is a no-op.

### 1.2 Which flat keys stay `content`, which become `config`

When a note is flat, the compiler splits it by identity vs behaviour:

- **content:** `type`, `label`, `placeholder`, `info`, `value`, `checked`, `options`,
  `multiple`, `accept`
- **config:** every other key, plus `range` (always behaviour, even if authored flat)

`multiple` and `accept` are behaviour words in the type contract, but they belong to the
chooser/file _field_, so the compiler leaves them in `content`. Both spellings work.

---

## 2. `content` — what the field is

`iInputContentNode` = identity + text + value + choices.

| Property      | Type                                            | Applies to                                          | Description                                                                 |
| ------------- | ----------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------- |
| `type`        | string                                          | all                                                 | Discriminator. Defaults to `"text"`. See §4 for the 20 types.               |
| `id`          | string                                          | all                                                 | Derived from `label` if absent. Feeds the control `id` and the label `for`. |
| `name`        | string                                          | all                                                 | Derived from `id`. Submitted key; must be unique per sheet.                 |
| `label`       | string                                          | all                                                 | Caption. Authored as `title`.                                               |
| `placeholder` | string                                          | textual                                             | Empty-state hint.                                                           |
| `info`        | string                                          | all                                                 | Help text rendered as the last, full-width child of the field.              |
| `value`       | string \| number \| boolean \| string[] \| null | all                                                 | Current value. A choice group may hold a comma string or an array.          |
| `checked`     | boolean                                         | `checkbox`, `radio`                                 | Toggle state.                                                               |
| `options`     | Array\<string \| { value, label, icon? }\>      | `select`, `dropdown`, `picker`, `checkbox`, `radio` | Choice list. A bare string means `{ value, label }`.                        |

`options` is refused (type-level `never`) on any type that does not choose.

---

## 3. `config` — how the field behaves

### 3.1 Constraints (`iInputConstraint`)

Filtered per type by `INPUT_TYPE_REGISTRY` (§4): a type that does not list an attribute
silently drops it.

| Property                  | Type                                                                    | Types that accept it                                                    | Description                            |
| ------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------- |
| `required`                | boolean                                                                 | all but `dropdown`/`picker` markup                                      | Native `required`.                     |
| `min` / `max`             | number \| string                                                        | `number`, `range`, `date`, `time`, `datetime-local`                     | Bounds.                                |
| `step`                    | number \| `"any"`                                                       | `number`, `range`                                                       | Increment; `"any"` lets decimals pass. |
| `minlength` / `maxlength` | number                                                                  | `text`, `textarea`, `email`, `password`, `url`, `tel`                   | Length limits.                         |
| `pattern`                 | string                                                                  | `text`, `email`, `password`, `url`, `tel`                               | Native regex.                          |
| `accept`                  | string                                                                  | `file`                                                                  | MIME/list filter.                      |
| `autocomplete`            | string                                                                  | `text`                                                                  | Native autocomplete token.             |
| `inputmode`               | `"none"\|"text"\|"decimal"\|"numeric"\|"tel"\|"search"\|"email"\|"url"` | `text`, `number`, `email`, `url`, `tel`                                 | Virtual-keyboard hint.                 |
| `rows` / `cols`           | number                                                                  | `textarea`                                                              | Textarea size.                         |
| `multiple`                | boolean                                                                 | `select`, `dropdown`, `picker`, `file` (authored flat: also `checkbox`) | Multi-select / multi-file.             |

### 3.2 State (`iInputState`)

| Property   | Type              | Description                                                                                                         |
| ---------- | ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| `disabled` | boolean           | Native `disabled`.                                                                                                  |
| `readonly` | boolean           | Native `readonly`.                                                                                                  |
| `editable` | boolean           | Stay writable while a control set locks its scope → `data-editable` on the wrapper.                                 |
| `loading`  | boolean           | Field data is still arriving → `loading` class on the control. Replaces the old `className: "loading"` shortcut.    |
| `error`    | boolean \| string | `true` = invalid, no message; a string = invalid **and** the message. Pass `err.message`, never the `Error` object. |

### 3.3 Layout (`iInputLayout`)

| Property     | Type                               | Description                                                                                                                                                                                                        |
| ------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `position`   | `"top"\|"left"\|"right"\|"bottom"` | Label position (`data-position`).                                                                                                                                                                                  |
| `useLabel`   | boolean                            | Render the caption at all.                                                                                                                                                                                         |
| `display`    | `"block"\|"inline"`                | Wrapper display (`data-display`).                                                                                                                                                                                  |
| `wide`       | number \| string \| null           | Share of a form row, read by `@aio-ui/form`.                                                                                                                                                                       |
| `attributes` | `{ name, value }[]`                | Escape hatch, applied last.                                                                                                                                                                                        |
| `view`       | string                             | Visual variant, one word per owner type: `file` → `list`\|`thumbnails`; `dropdown` → `select`\|`datalist`; `picker` → `icon`\|`image`\|`media`\|`swatch`; `checkbox`/`radio` → `toggle`. Replaces the old `style`. |
| `shape`      | `"round"\|"square"`                | Slider shell, `checkbox`/`radio` in `"toggle"` view only.                                                                                                                                                          |
| `column`     | number                             | Grid track count for a picker panel (`picker` only).                                                                                                                                                               |

### 3.4 Events (`iInputEvents`)

| Property     | Type                  | Description                                                                                                 |
| ------------ | --------------------- | ----------------------------------------------------------------------------------------------------------- |
| `calculator` | `iCalculationFormula` | Calculation strategy attached to the field (usually a readonly total), read by the form calculation engine. |

### 3.5 Module settings

`actions` / `popover` are legal on **every** type (wrapper-level). The rest belong to one
owner type and are refused elsewhere.

| Property                  | Owner      | Description                                                                     |
| ------------------------- | ---------- | ------------------------------------------------------------------------------- |
| `actions`                 | any        | Button set on the field: presets (`"editor"`, `"repeater"`) or definitions.     |
| `popover`                 | any        | HTML string or element attached by the popover module.                          |
| `apiUrl`                  | `dropdown` | Remote option source.                                                           |
| `debounceDelay`           | `dropdown` | Debounce for `apiUrl` fetches (ms).                                             |
| `onSelect`                | `dropdown` | `(value, id) => void`, single choice.                                           |
| `onMultiChange`           | `dropdown` | `(items) => void`, multi choice.                                                |
| `dropdown`                | `dropdown` | **Deprecated** escape hatch forwarded to `DropdownBuilder`. Prefer a named key. |
| `expanded` / `searchable` | `picker`   | Panel starts open / accepts a query.                                            |
| `onFileSelected`          | `file`     | `(files, field) => void \| Promise<void>`.                                      |
| `thumbnail`               | `file`     | Thumbnail previews in the picked-file list.                                     |
| `maxUpload`               | `file`     | Max number of files.                                                            |
| `maxFileSize`             | `file`     | Max size **in bytes** (the settings UI shows MB).                               |
| `groupUnallowed`          | `file`     | Group rejected files instead of failing one by one.                             |
| `csv`                     | `file`     | Mark the file as tabular so a table owner may preview it.                       |

### 3.6 Apps Script metadata (`iAppsScriptConfigMeta`)

Host-only storage address. **Never** travels to a public payload that renders a page.

| Property  | Type             | Description                                               |
| --------- | ---------------- | --------------------------------------------------------- |
| `sheet`   | number \| string | Sheet id (or name) the column lives on.                   |
| `cell`    | string           | A1 address of the header cell that holds the note.        |
| `skipped` | boolean          | Keep the value in `data`, hide the field from every form. |

### 3.7 `range` — choices from a named range

`range` is the sheet spelling of `options`: it names a **named range** (usually in `vars`).
Only the chooser types accept it. The server resolves it before the browser sees anything:

```json
{ "title": "Category", "type": "select", "range": "CategoryList" }
```

```js
// DataService resolves the range into choices and drops the raw values from the note
props.options = values.map((value) => ({ value, label: value }));
```

---

## 4. Types and the attribute matrix

Twenty types. Anything not in a row's list is dropped for that type.

| `type`           | Control                | Accepted attributes                                                                                                                  |
| ---------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `text`           | `input`                | `placeholder`, `name`, `required`, `disabled`, `readonly`, `maxlength`, `minlength`, `pattern`, `autocomplete`, `inputmode`, `value` |
| `textarea`       | `textarea`             | `placeholder`, `name`, `required`, `disabled`, `readonly`, `rows`, `cols`, `maxlength`, `minlength`                                  |
| `number`         | `input`                | `placeholder`, `name`, `required`, `disabled`, `readonly`, `min`, `max`, `step`, `inputmode`, `value`                                |
| `select`         | `select`               | `name`, `required`, `disabled`, `multiple`, `value`                                                                                  |
| `dropdown`       | DropdownBuilder        | `name`, `required`, `disabled`, `value`                                                                                              |
| `picker`         | PickerBuilder          | `name`, `required`, `disabled`, `value`                                                                                              |
| `actions`        | `input`                | `name`, `value`, `required`, `disabled`                                                                                              |
| `checkbox`       | `input[type=checkbox]` | `name`, `value`, `required`, `disabled`, `checked`                                                                                   |
| `radio`          | `input[type=radio]`    | `name`, `value`, `required`, `disabled`, `checked`                                                                                   |
| `range`          | `input`                | `name`, `value`, `required`, `disabled`, `min`, `max`, `step`                                                                        |
| `date`           | `input`                | `name`, `value`, `required`, `disabled`, `min`, `max`                                                                                |
| `time`           | `input`                | `name`, `value`, `required`, `disabled`, `min`, `max`                                                                                |
| `datetime-local` | `input`                | `name`, `value`, `required`, `disabled`, `min`, `max`                                                                                |
| `file`           | `input[type=file]`     | `name`, `required`, `disabled`, `accept`, `multiple`                                                                                 |
| `color`          | `input`                | `name`, `value`, `required`, `disabled`                                                                                              |
| `email`          | `input`                | `placeholder`, `name`, `required`, `disabled`, `readonly`, `maxlength`, `minlength`, `pattern`, `inputmode`, `value`                 |
| `password`       | `input`                | `placeholder`, `name`, `required`, `disabled`, `readonly`, `maxlength`, `minlength`, `pattern`, `value`                              |
| `url`            | `input`                | `placeholder`, `name`, `required`, `disabled`, `readonly`, `maxlength`, `pattern`, `inputmode`, `value`                              |
| `tel`            | `input`                | `placeholder`, `name`, `required`, `disabled`, `readonly`, `maxlength`, `pattern`, `inputmode`, `value`                              |
| `hidden`         | `input`                | `name`, `value`, `required`, `disabled`                                                                                              |

An unknown or missing `type` falls back to the `text` row.

---

## 5. Examples

### 5.1 Text field

```json
{
  "title": "Website Address",
  "type": "url",
  "placeholder": "https://example.com",
  "info": "Shown in the profile header link.",
  "required": true
}
```

Compiles to:

```js
{
  content: {
    type: "url",
    label: "Website Address",
    id: "website-address",
    name: "websiteAddress",
    placeholder: "https://example.com",
    info: "Shown in the profile header link.",
  },
  config: { required: true },
}
```

### 5.2 Select fed by a named range

```json
{
  "title": "Category",
  "type": "select",
  "range": "CategoryList",
  "useLabel": true
}
```

Compiles to `content.options` (filled by the server) and `config.useLabel`.

### 5.3 Toggle checkbox

```json
{
  "title": "Auto Translate",
  "type": "checkbox",
  "checked": true,
  "view": "toggle",
  "shape": "round",
  "wide": 4
}
```

### 5.4 File field

```json
{
  "title": "Cover Image",
  "type": "file",
  "accept": "image/*",
  "view": "thumbnails",
  "thumbnail": true,
  "maxUpload": 3,
  "maxFileSize": 5242880
}
```

The uploader only reports raw `File` objects. To actually store them, the owning form must opt
into a `config.files` policy; the CMS forms already do
(`files: (files) => FileUploader.toDrivePayload(files)` in `AioViewFactory`), and the server's
`submitFormRecord` uploads the resulting `bytes` to Drive. Details in
[File Upload](./FILE_UPLOAD.MD).

### 5.5 Grouped textarea

```json
{
  "title": "Notes",
  "type": "textarea",
  "rows": 5,
  "minlength": 10,
  "display": "block"
}
```

### 5.6 Hidden column (kept in data, hidden in forms)

```json
{
  "title": "Internal Code",
  "type": "text",
  "skipped": true
}
```

---

## 6. Migrating an old note

Old notes are read on the next pass and rewritten flat automatically. Map the words:

| Old key                             | Now                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `title`                             | `label` (authored spelling stays `title`)                                                                           |
| `style`                             | `view` (one word per type: `toggle`, `select`/`datalist`, `icon`/`image`/`media`/`swatch`, `list`/`thumbnails`)     |
| `className`                         | gone — per-field skin is `config.selectors["@field"].className` on that instance; `loading` became `config.loading` |
| `field`                             | gone — the wrapper is owned by `@aio-ui/form`                                                                       |
| `content` (button text)             | `actions`                                                                                                           |
| `icon`, `position` on non-label use | `actions` / `attributes`                                                                                            |
| `wide`                              | unchanged, now read by `@aio-ui/form`                                                                               |
| `useLabel`                          | unchanged                                                                                                           |

Carried over without change: `type`, `title`, `placeholder`, `required`, `disabled`,
`checked`, `value`, `options`, `range`, `multiple`, `rows`, `min`, `max`, `step`.

---

## See also

- [Fields & Form Editor](./FIELDS.MD) — the friendly way to edit these notes
- [File Upload](./FILE_UPLOAD.MD) — the `file` type and `UploadService`
- [Settings Reference](./SETTINGS_REFERENCE.MD) — the settings forms built from the same schema
- [REST API](./REST_API.MD) — `content.name` is the JSON key that `doGet` returns and `doPost` accepts
