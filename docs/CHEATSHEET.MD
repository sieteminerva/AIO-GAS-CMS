# CHEATSHEET

## 📡 Quick API Reference

### Base URL

```
https://script.google.com/macros/s/{deploymentId}/exec
```

This URL answers only after the project is deployed as a **Web App** — see
[Deploy as Web App](./DEPLOY_APP.MD) and the
[Google web app guide](https://developers.google.com/apps-script/guides/web). The URL and API
key are listed together in [Settings → Deployment](./GUIDE.MD#deployment).

---

## Query Parameters

| Param        | Description                                   |
| :----------- | :-------------------------------------------- |
| `sheet`      | Sheet name to query **(required)**            |
| `apiKey`     | API key (required if configured in Settings)  |
| `page`       | Page number (Default: `1`)                    |
| `limit`      | Items per page (Default: `10`)                |
| `sortBy`     | Column name to sort by                        |
| `order`      | Sort direction: `asc` or `desc`               |
| `lang`       | Target language sheet (e.g., `en`, `id`)      |
| `category`   | Case-insensitive filter for `category` column |
| _any column_ | Any column name works as a filter             |

---

## curl Examples

### GET — Read

```bash
# Basic query
curl "https://script.google.com/macros/s/{id}/exec?sheet=Posts"

# With auth
curl "https://script.google.com/macros/s/{id}/exec?sheet=Posts&apiKey=CMSxyz"

# Paginated + sorted
curl "https://script.google.com/macros/s/{id}/exec?sheet=Posts&page=1&limit=10&sortBy=title&order=asc"

# Filtered + translated
curl "https://script.google.com/macros/s/{id}/exec?sheet=Products&category=Electronics&lang=en"

# Filter by any column
curl "https://script.google.com/macros/s/{id}/exec?sheet=Orders&status=pending&customer=Acme"
```

### POST — Create

```bash
curl -X POST "https://script.google.com/macros/s/{id}/exec?sheet=Posts&apiKey=CMSxyz" \
  -H "Content-Type: application/json" \
  -d '{"action":"create","data":{"Title":"Hello","Category":"News"}}'
```

```javascript
// Browser fetch() — CORS-safe: text/plain avoids the OPTIONS preflight
fetch("https://script.google.com/macros/s/{id}/exec?sheet=Posts&apiKey=CMSxyz", {
  method: "POST",
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify({ action: "create", data: { title: "Hello", category: "News" } }),
})
  .then((res) => res.json())
  .then((result) => (result.success ? console.log(result) : console.error(result.statusCode, result.message)));
```

### POST — Update

```bash
curl -X POST "https://script.google.com/macros/s/{id}/exec?sheet=Posts&apiKey=CMSxyz" \
  -H "Content-Type: application/json" \
  -d '{"action":"update","data":{"UUID":"abc-123","Title":"Updated"}}'
```

### POST — Delete

```bash
curl -X POST "https://script.google.com/macros/s/{id}/exec?sheet=Posts&apiKey=CMSxyz" \
  -H "Content-Type: application/json" \
  -d '{"action":"delete","data":{"UUID":"abc-123"}}'
```

---

## client-side: google.script.run

These are the **consumer proxies** — the only globals `google.script.run` can reach:

```javascript
// Read one stored setting
const settings = await proxy.getStoredProperties("SETTINGS_KEY");

// Write one setting (the HEADERS key also rewrites the column notes)
await proxy.updateProperty("SETTINGS_KEY", { autoTranslate: true });

// Create a record; file values are uploaded to Drive first
await proxy.submitFormRecord("Posts", { title: "Hello", category: "News" });

// Read one record from a kv table (row tables: use GET with a UUID filter)
await proxy.getRecord("profile");

// Form Editor option sources
const ranges = await proxy.getNamedRanges();
await proxy.createNamedRange("SegmentRange", sheetId, "B1");
```

> `_loadData`, `_updateData`, `_insertTable`, `_getHeadersSchema` and `_invalidateCache` are
> **page helpers** defined in `server-script.html` inside the bundled HTML — they wrap these
> proxies and cache into `localStorage`. They are not consumer globals; do not re-implement
> them in `Code.js`.

---

## Response Format

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Data retrieved successfully",
  "data": { ... }
}
```

| Field        | Description                           |
| ------------ | ------------------------------------- |
| `statusCode` | HTTP status (200, 400, 401, 404, 500) |
| `success`    | `true` for 2xx, `false` otherwise     |
| `message`    | Human-readable description            |
| `data`       | Payload (present on success)          |

---

## Response Helpers (Server-Side)

| Use Case                  | Helper                                                     |
| ------------------------- | ---------------------------------------------------------- |
| Success (GET/POST/UPDATE) | `APIService.createResponse().ok("Message", data)`          |
| Invalid request           | `APIService.createResponse().badRequest()`                 |
| Invalid auth              | `APIService.createResponse().unauthorized()`               |
| No permission             | `APIService.createResponse().forbidden()`                  |
| Not found                 | `APIService.createResponse().notFound()`                   |
| Internal error            | `APIService.createResponse().internalError(err.message)`   |
| Custom code               | `APIService.createResponse().custom(201, "Created", data)` |

---

## Common Patterns

```javascript
// Fetch + render in one call
async function loadAndRender() {
  const headers = await new Promise((resolve, reject) => {
    google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)._getHeadersSchema();
  });
  renderForm(headers);
}

// Submit with files
const formData = { Title: "Post", Attachment: [{ name: "img.png", mimeType: "image/png", base64Data: "..." }] };
google.script.run.insertTable("Posts", formData);
```

---

## See Also

- [REST API Reference](./REST_API.MD) — full API documentation
- [Getting Started](./GETTING_STARTED.MD) — step-by-step guide
- [Translation](./TRANSLATION.MD) — `?lang=` parameter details
