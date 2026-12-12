# File Upload

The CMS integrates with **Google Drive** for file storage. Files uploaded through forms or the API are stored in a dedicated Drive folder, renamed by their Drive ID for uniqueness, and returned as direct access URLs.

---

## How It Works

```sequence
sequenceDiagram
Browser->>Browser: Form submission with a file, FileUploader reads it as base64
Browser->>CORE: google.script.run.insertTable
CORE->>Data: DataService.upsertRow
CORE->>Upload: UploadService.uploadFiles(files, options)
Upload->>Upload: validate size (maxFileSize) and count (maxUpload)
Upload->>Upload: decode base64 to Blob
Upload->>Drive: DriveApp.getFolderById(driveFolderId)
Upload->>Drive: folder.createFile(blob)
Upload->>Drive: file.setName("{fileId}.{ext}")
Upload-->>Data: download URL, saved to the sheet cell
```

---

## Configuration

### In Settings Sidebar

| Setting           | Default                | Description                  |
| ----------------- | ---------------------- | ---------------------------- |
| **Max File Size** | 5 MB (`5242880` bytes) | Maximum single file size     |
| **Max Upload**    | `10`                   | Maximum files per submission |

### In `manifest.js`

```javascript
DEFAULT_SETTINGS: {
    maxFileSize: 5 * 1024 * 1024,  // 5 MB in bytes
    maxUpload: 10,
    driveFolderId: "",              // auto-created during setup
}
```

---

## Client-Side: File Field

The file picker is the `@aio-ui/input` file type — `AioViewFactory` hands the header node to
`InputAttributeBuilder.create()`, which renders the uploader. No app-local builder and no
jQuery plugin involved.

### Usage in Forms

When a header has `type: "file"`, the form renders the uploader for it:

```json
{
  "title": "Attachment",
  "type": "file",
  "multiple": true,
  "accept": "image/*,application/pdf",
  "view": "list",
  "maxUpload": 5,
  "maxFileSize": 5242880
}
```

The widget:

- Validates file count against `maxUpload` and size against `maxFileSize` (bytes)
- Shows preview thumbnails and remove buttons (`view: "thumbnails"`)
- Reports the raw selected `File` objects; converting them for transport is the form's job
  (see [Client wiring](#client-wiring))

---

## Server-Side: UploadService

### `uploadFiles(files, options)`

Accepts an array of file objects, validates, and uploads each:

```javascript
// Internal flow
uploadFiles(files, options) {
    // 1. Validate count
    if (files.length > options.maxUpload) throw Error;

    // 2. Upload each file
    return files.map(f => uploadFile(f, options));
}
```

### `uploadFile(inputFile, options)`

```javascript
uploadFile(inputFile, options) {
    // 1. Validate size
    const fileSize = inputFile.bytes
        ? inputFile.bytes.length
        : Utilities.base64Decode(inputFile.base64Data).length;
    if (fileSize > options.maxFileSize) throw Error;

    // 2. Decode to Blob
    const blob = inputFile.bytes
        ? Utilities.newBlob(inputFile.bytes, inputFile.mimeType, inputFile.name)
        : Utilities.newBlob(Utilities.base64Decode(inputFile.base64Data), inputFile.mimeType, inputFile.name);

    // 3. Upload to Drive
    const folder = DriveApp.getFolderById(options.driveFolderId);
    const file = folder.createFile(blob);

    // 4. Rename (autoRename = true by default)
    const ext = inputFile.name.substring(inputFile.name.lastIndexOf("."));
    file.setName(`${file.getId()}${ext}`);

    // 5. Return download URL
    return createDownloadUrl(file.getId(), true);
}
```

---

## File Naming Convention

Uploaded files are renamed to `{driveFileId}.{originalExtension}`:

| Original Name  | Drive ID    | Stored Name  |
| -------------- | ----------- | ------------ |
| `photo.jpg`    | `1a2b3c...` | `1a2b3c.jpg` |
| `document.pdf` | `4d5e6f...` | `4d5e6f.pdf` |

This prevents name collisions and makes files uniquely identifiable.

---

## Download URLs

Files stored in the sheet cell as:

```
https://drive.google.com/uc?export=download&id={driveFileId}
```

The `createDownloadUrl()` helper generates this format for direct download access.

---

## Limits

| Limit                      | Value                       |
| -------------------------- | --------------------------- |
| Max file size              | Configurable (default 5 MB) |
| Max files per submission   | Configurable (default 10)   |
| Google Drive storage       | 15 GB (free Google account) |
| Apps Script execution time | 6 minutes per execution     |

---

## Security

- Files are stored in a **dedicated Drive folder** created during setup
- File names are replaced with Drive IDs (no original names exposed in URLs)
- Upload folder ID is stored in Script Properties (not in sheet cells)

---

## Client wiring

`@aio-ui/form` defaults `config.files` to `"ignore"`: a submitted file input is not sent
anywhere. The CMS registers the policy **once on the `FormBuilder`** — `AioViewFactory`'s
`form` getter — and `Base.create()` merges the builder config into every `create()`, so each
form inherits it without per-form wiring:

```javascript
// AioViewFactory — get form()
new FormBuilder({
  modules: new ModuleLoader("form", [...FORM_ADAPTER_DEFINITIONS, messageFormAdapter]),
  inputModules: INPUT_MODULE_DEFINITIONS,
  files: (files) => ClientUtils.filesForDrive(files),
});
```

The policy receives the uploader's raw map `{ [inputName]: File[] }` and turns each `File` into
`{ name, mimeType, size, bytes }` (a byte array), because `google.script.run` cannot serialize a
`File`. The policy's result is merged into the submit payload by the form adapter, so
`detail.data` already carries it when the controller submits.

> `FileUploader.getFilesForGoogleDrive` does the same conversion, but it is a `static` on a class
> `@aio-ui/input` does not export from its public surface — so it is not on the `AioUI` CDN global,
> and importing `@aio-ui/input/file-uploader` would inline `node_modules` into the GAS build. The
> small mirror in `ClientUtils` keeps the CDN boundary intact.

```mermaid
flowchart LR
  U[FileUploader] -->|File[]| P[config.files policy]
  P -->|filesForDrive| B["{ name, mimeType, size, bytes }"]
  B --> S[submitFormRecord]
  S -->|uploadFiles| D[(Drive)]
  S -->|URL string| T[(sheet cell)]
```

On the server, `submitFormRecord` detects a value whose first item has `bytes`, uploads it with
`UploadService.uploadFiles`, and replaces the field with the joined URL(s) before writing the
record. `ProfilePageController` keeps the array whole into that call and restores the previous
URL in its in-memory state afterwards, so a later tab submit never re-uploads the bytes.

`uploadFile` accepts either `bytes` (byte array) or `base64Data` (base64 string); the client
sends `bytes`, the shorter path for `Utilities.newBlob`.

---

## Next

- [Input Configuration](./INPUT_CONFIGURATION.MD) — configure `type: "file"` headers
- [Settings Reference](./SETTINGS_REFERENCE.MD) — `maxFileSize` and `maxUpload`
