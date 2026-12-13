# AIO-GAS-CMS — Master Documentation Audit & Improvement Notes

---

## 1. `README.md` (Checklist Penyempurnaan)

- [ ] **Visual Preview:** Tambahkan 1 tangkapan layar (screenshot) atau GIF _Sidebar Form Editor_ di dalam Google Sheets tepat di bawah paragraf pembuka.
- [ ] **Clickable Links:** Ubah daftar halaman pada bagian **Documentation** menjadi tautan Markdown yang langsung mengarah ke URL situs live (`https://github.io...`).
- [ ] **License:** Tambahkan file `LICENSE` (misalnya MIT License) di root repositori agar batas legal penggunaan template/dokumentasi jelas.
- [ ] **Library Clarity:** Jelaskan secara eksplisit di bagian awal bagaimana pengguna bisa menyalin template / mendapatkan akses ke core library agar pengunjung tidak bingung melihat repositori yang hanya berisi file dokumentasi.

---

## 2. `GETTING_STARTED.MD`

### Tambahan di bawah Step 1 (Copy the Template):

> **Privacy & Ownership:** Your copied spreadsheet, bound script, and upload folder live 100% inside your own Google Drive. The framework provider has zero access to your files, data, or API keys.

### Tambahan di awal Step 2 (Run the Setup):

> **Wait a few seconds:** After copying the template, Google Sheets may take 3–10 seconds to load the custom menu (`📂 Google Sheets CMS`) in the top toolbar.

> **Expected Google Security Warning:** Because this script runs under your own Google account as an unverified personal project, Google will show a _"Google hasn't verified this app"_ screen the first time you run it. This is normal. Click **Advanced** → **Go to AIO-GAS-CMS (unsafe)** → **Allow** to grant the script permission to manage your spreadsheet and Drive folder.

---

## 3. `DEPLOY_APP.MD`

### Update Tabel di Section 6 (Common issues):

| Issue                                     | Fix                                                                                                                                                         |
| :---------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Endpoint returns HTML, not JSON           | Deployment type must be **Web app** (not API Executable), and the URL must end in `/exec` (not `/dev`).                                                     |
| "You do not have permission"              | Set _Who has access_ to **Anyone**.                                                                                                                         |
| 401 Unauthorized                          | `apiKey` mismatch — compare **⚙ Settings → Deployment** with your request.                                                                                  |
| 404 Sheet not found                       | Sheet name is case-sensitive; generated translation sheets are not directly queryable via `sheet=`.                                                         |
| Code or library updates not taking effect | Editing script files does not update the live `/exec` endpoint. Go to **Deploy → Manage deployments**, click the pencil icon, and deploy a **New version**. |

---

## 4. `REST_API.MD`

### Tambahan di Section Response Format:

> **Checking Status Codes in Frontend Apps:** Due to Google Apps Script's `ContentService` architecture, the server always responds with a native HTTP `200 OK` status (following a `302` redirect) even when returning `400`, `401`, or `404` errors. Always check `response.success` or `response.statusCode` inside the parsed JSON payload rather than relying solely on `fetch()`'s `res.ok`.

### Tambahan di Section POST — Create / Update / Delete:

#### Calling POST from a Browser (`fetch` & CORS)

When calling `POST` endpoints from client-side JavaScript (`React`, `Vue`, `Astro`, or vanilla `fetch`), **do not** set `"Content-Type": "application/json"`. Doing so triggers a browser CORS preflight (`OPTIONS`) request, which Google Apps Script does not support and will block.

Instead, send the JSON string as `text/plain` so the browser treats it as a simple request:

```javascript
const response = await fetch("https://google.com", {
  method: "POST",
  headers: {
    "Content-Type": "text/plain;charset=utf-8",
  },
  body: JSON.stringify({
    action: "create",
    data: {
      Title: "New Blog Post",
      Category: "Updates",
      Content: "Hello world!",
    },
  }),
});

const result = await response.json();
if (!result.success) {
  console.error(result.statusCode, result.message);
}
```

### Klarifikasi Naming Key (Header Asli vs `camelCase`):

- [ ] Jelaskan di bagian `GET` dan `POST` apakah key JSON menggunakan **nama header kolom persis seperti di Row 1 sheet** (`"Title"`, `"Website Address"`) atau **`camelCase` hasil kompilasi `content.name`** (`"title"`, `"websiteAddress"`), karena di `REST_API.MD` tertulis `"Title"` sementara di `INPUT_CONFIGURATION.MD` tertulis `content.name` sebagai JSON key.

---

## 5. `TROUBLESHOOTING.MD`

### Tambahan di Section API (Browser CORS Issue):

#### CORS error when calling POST from a frontend web app

**Cause:** Sending `Content-Type: application/json` triggers a preflight `OPTIONS` request, which Google Apps Script Web Apps do not support.

**Fix:**

1. Change the `Content-Type` header in your `fetch()` call to `text/plain;charset=utf-8`.
2. Keep `body: JSON.stringify(...)` as-is; the server still parses the JSON string properly.

### Tambahan di Section Setup (Custom Menu Missing):

#### Custom menu (`📂 Google Sheets CMS`) does not appear

**Cause:** `onOpen()` takes a few seconds to initialize on fresh copies, or multiple Google accounts are logged into the same browser session.

**Fix:**

1. Wait 5–10 seconds and refresh the browser tab.
2. If you are logged into multiple Google accounts in the same browser, open the spreadsheet in an Incognito window or a dedicated browser profile (Google Apps Script UIs often fail silently under multi-login sessions).

---

## 6. `CONSUMER.MD`

### Tambahan di Section 1 (`appsscript.json` & Library Version):

> **Library Version Pinning:** When attaching the `CMS` library in **Project Settings → Libraries**, select the latest stable version number (not `HEAD` / Development mode) for production spreadsheets so unexpected maintainer updates do not break live deployments.

### Tambahan di Section 3 (Rules of the consumer realm):

- [ ] Tambahkan baris aturan pada tabel:
      `| Never enable Development Mode on the library in production | HEAD mode bypasses version pinning and may introduce breaking changes mid-flight |`

---

## 7. `CHEATSHEET.MD`

### Tambahan di Section curl Examples / Frontend Fetch:

```javascript
// Browser fetch() — POST Create (CORS-safe)
fetch("https://google.com{id}/exec?sheet=Posts&apiKey=CMSxyz", {
  method: "POST",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify({ action: "create", data: { Title: "Hello", Category: "News" } }),
})
  .then((res) => res.json())
  .then(console.log);
```

### Konsistensi Nama Fungsi RPC:

- [ ] Pastikan nama fungsi di bagian `client-side: google.script.run` (`loadData()`, `insertTable()`, `_getHeadersSchema()`, `_updateData()`, `_invalidateCache()`) konsisten dengan fungsi proxy yang didokumentasikan di `CONSUMER.MD` (`submitFormRecord`, `getRecord`, dll.), atau beri label jika itu adalah method internal modul.

---

## 8. `GUIDE.MD` & `TRANSLATION.MD` & `INPUT_CONFIGURATION.MD`

### `GUIDE.MD`

- [ ] **Fokus Audiens:** Karena halaman ini ditujukan untuk _pemakai_ (`Untuk: pemakai`), pertimbangkan membungkus referensi kode internal (`src-server/manifest.js`, `GUIBuilder/MenuBuilder.js`, `ClientUtils.compileHeader`) ke dalam blok `<details><summary>Under the hood (Maintainer notes)</summary>...</details>` agar pembaca non-teknis tidak kewalahan.

### `TRANSLATION.MD`

- [ ] **Kuota Google Translate (`LanguageApp`):** Tambahkan catatan singkat di bagian _Performance Notes_ bahwa `LanguageApp.translate()` memiliki kuota harian bawaan Google Apps Script (sekitar 5.000–20.000 panggilan/hari tergantung tipe akun Google Workspace vs Gmail gratis), sehingga saat mengaktifkan terjemahan awal pada tabel berisi ribuan baris sebaiknya dilakukan bertahap.

### `INPUT_CONFIGURATION.MD`

- [ ] **Sinkronisasi Penjelasan JSON Key:** Pastikan bagian _See also → REST API — how content.name becomes the JSON key_ selaras dengan perilaku aktual `doGet` / `doPost` di `REST_API.MD`.
