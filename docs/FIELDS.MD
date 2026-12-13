# Fields & Form Editor

A field is just a **column**. Row 1 of every sheet holds one note per header, and that note
is the field: its label, its input type, its options and its rules. The Forms page renders
those notes as a form; the Form Editor edits them in place.

> **Untuk:** pemakai — tidak perlu menulis JSON.

---

## 1. The fast path — Form Editor

Open **📑 Forms → 🛠️ Form Editor** from the spreadsheet menu. Pick a sheet, and every field
appears as one accordion entry. Each entry is the field's attribute matrix: the type chooser
on top, then one control per attribute.

Change what you need, then press **Update**. The merged note is written back to the header
cell through the same bridge the rest of the app uses — there is no page-level Save and no
redeploy. The Forms page, the REST API and any website reading the sheet all see the change
on the next request.

![Form Editor — attribute matrix](./assets/images/form-editor_sidebar_1.png)

### What you can change

| Attribute           | What it does                                                                          |
| ------------------- | ------------------------------------------------------------------------------------- |
| **type**            | Which control is rendered (`text`, `number`, `select`, `checkbox`, `date`, `file`, …) |
| **placeholder**     | Grey hint inside an empty input                                                       |
| **required**        | Blocks submit until filled                                                            |
| **options / range** | The list a `select`, `dropdown` or `radio` picks from                                 |
| **view**            | Renders `radio`/`checkbox` as a switch (`toggle`) instead                             |
| **skipped**         | Keeps the column in the sheet but hides it from forms                                 |

Changing the type rebuilds the entry in place, so the controls always match the type you are
looking at.

![Form editor — the range row](./assets/images/form-editor_sidebar_2.png)

### Options from a named range

For `select`, `dropdown` and `radio`, the **range** row decides where the choices come from:

- Type the name of an existing **named range** (for example `SegmentRange`).
- The hint under the input lists the named ranges the spreadsheet already has.
- **Create** builds a named range from the field's own header cell — the column below row 1 —
  and refreshes the list. No trip to the spreadsheet UI.

## 2. What you never author

Only **`title`** is written by hand, and the Form Editor writes it for you. Everything else is
derived at runtime: `label`, `id` and `name` are compiled from the title, the sheet name and
the column position. Two consequences worth remembering:

- Renaming a column changes the JSON key in the API response. Rename deliberately.
- The same derived name is used in the sheet, the form payload and the API JSON — there is no
  mapping table to keep in sync.

## 3. Hiding a column without deleting it

Set **skipped** (`config.skipped: true`). The column stays in the sheet and still appears in
API responses, but the Forms page stops rendering it. This is the usual home for `UUID`,
`timestamp` and internal bookkeeping columns.

## 4. When the GUI is not enough

The matrix covers the common attributes. Anything else — grouped textareas, file uploader
policies, per-field selectors, migrating an old note — lives in the note itself. The full
schema, with one example per type, is in
[Input Configuration](./INPUT_CONFIGURATION.MD).

---

## See also

- [The App](./GUIDE.MD) — the menu, settings tabs and modules around the form.
- [Input Configuration](./INPUT_CONFIGURATION.MD) — the `{ content, config }` reference.
- [File Upload](./FILE_UPLOAD.MD) — the `file` type end to end.
- [REST API](./REST_API.MD) — how the derived `name` becomes the JSON key.
