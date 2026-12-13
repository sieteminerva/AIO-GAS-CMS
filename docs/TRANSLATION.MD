# Translation (i18n)

> **Untuk:** pemakai (Settings → Language) dan consumer developer (`?lang=`).

The CMS includes a built-in **auto-translation engine** powered by Google Translate (`LanguageApp`). It clones your source data into language-specific sheets, isolates translatable columns, and keeps translations synchronized on every insert/update.

---

## How It Works

```flowchart
flowchart LR
Source[Products: UUID, Name, other columns] -->|auto-translate on insert or update| Target[Products en: read-only clone]
```

1. When you enable auto-translate, the system creates a **translation sheet** named `{SourceSheet} [{lang}]` (e.g., `Products [en]`)
2. The translation sheet is marked with developer metadata (`IS_TRANSLATION_FOR` → source sheet ID)
3. On every insert/update, translatable columns are translated and synced
4. Translation sheets are **read-only** — hidden from forms and API mutations

---

## Configuration

### In Settings Sidebar

Navigate to **📂 Google Sheets CMS → ⚙️ Settings**:

| Setting                  | Description                                 |
| ------------------------ | ------------------------------------------- |
| **Auto Translate**       | Toggle ON to enable translation             |
| **Default Language**     | Source language (e.g., `id` for Indonesian) |
| **Translation Language** | Target language (e.g., `en` for English)    |
| **Translatable Columns** | Which columns to translate (multi-select)   |

### In `manifest.js`

```javascript
DEFAULT_SETTINGS: {
    autoTranslate: false,
    defaultLanguage: "en",
    translationLanguage: "",
    translatableColumns: "",  // comma-separated column names
}
```

---

## Translation Flow

```flowchart
flowchart TD
A[User inserts or updates a row in Products] --> B[DataService.upsertRow: settings.autoTranslate is true]
B --> C[TranslationService.autoTranslate]
C --> D[_formatSheetName: Products en, direction id-en]
D --> E{Translation sheet exists?}
E -->|yes| F[Translate this row, write to the matching row]
E -->|no| G[Create the sheet, copy headers, translate all rows]
F --> H[markTranslationSheet: IS_TRANSLATION_FOR metadata]
G --> H
H --> I[lockTranslationSheets: hide and protect]
```

---

## Translation Sheet Naming

| Source Sheet    | Translation Language | Translation Sheet |
| --------------- | -------------------- | ----------------- |
| `Products`      | `en`                 | `Products [en]`   |
| `Blog Posts`    | `id`                 | `Blog Posts [id]` |
| `Products [id]` | `en`                 | `Products [en]`   |

The `_extractSheetName()` parser strips existing `[lang]` suffixes, so `Products [id]` → `Products` (base name).

---

## Translatable Columns

By default, only columns **checked** in the Translatable Columns setting are translated. Non-translatable columns are copied as-is.

```javascript
// Example: only "Name" and "Description" are translated
translatableColumns: "Name,Description";
```

Columns typically **not** translated:

- `UUID`, `timestamp`, `Email Address` (always skipped)
- `price`, `quantity`, `url`, `image` (numeric/technical fields)

---

## Developer Metadata

Each translation sheet carries two metadata keys:

| Key                  | Value           | Purpose                                       |
| -------------------- | --------------- | --------------------------------------------- |
| `IS_TRANSLATION_FOR` | Source sheet ID | Identifies which source sheet this translates |
| `TRANSLATION_LANG`   | Language code   | Identifies the target language                |

This metadata is used by `getHeaderAttributes()` to **exclude** translation sheets from form dropdowns and to set `hasTranslation: true` on source sheet headers.

---

## Querying Translated Data via API

Use the `lang` parameter to fetch translated data:

```bash
# Get English translations
curl "https://script.google.com/macros/s/{id}/exec?sheet=Products&lang=en"

# Get original data (no lang param)
curl "https://script.google.com/macros/s/{id}/exec?sheet=Products"
```

---

## Performance Notes

- **Batch translation**: On first creation, all rows are translated in a single matrix operation (not row-by-row)
- **Incremental sync**: Subsequent inserts/updates translate only the affected row
- **Translation sheets are hidden**: Users cannot accidentally edit them through the UI

> **LanguageApp quota.** Translation calls run against Google's own `LanguageApp` service, which
> applies a daily quota per account. The exact ceiling is not published and depends on the
> account type, so enable translation on a large existing table in batches (a few hundred rows
> at a time) rather than all at once, and check **Executions** if writes start failing after a
> translation run.

---

## Next

- [Settings Reference](./SETTINGS_REFERENCE.MD) — all translation settings
- [REST API Reference](./REST_API.MD) — `?lang=` query parameter
