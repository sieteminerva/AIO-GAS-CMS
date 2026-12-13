# Deploy as Web App

> **Untuk:** consumer developer — the person who owns the spreadsheet's bound script project.

Publishing the endpoint is the only step between a working CMS and a URL your website can
call. There is no build step in the consumer realm: `doGet`/`doPost` are already in
`Code.js`, and the logic lives in the library.

---

## 1. First-time deployment

1. Open the spreadsheet → **Extensions → Apps Script**.
2. Click **Deploy → New deployment**.
3. Select type **Web app**.
4. Configure:

   | Setting        | Value                                                               |
   | -------------- | ------------------------------------------------------------------- |
   | Description    | `Production`                                                        |
   | Execute as     | `Me` (your Google account)                                          |
   | Who has access | `Anyone` for a public API, `Anyone with a Google account` otherwise |

5. Click **Deploy** and authorise the scopes (`spreadsheets`, `drive`,
   `script.external_request`, `script.container.ui`, `userinfo.email`).
6. Copy the **Web app URL** — that is your endpoint.

```
https://script.google.com/macros/s/{deploymentId}/exec
```

## 2. Your API key

The key lives in **⚙️ Settings → Deployment** together with the endpoint URL; the panel gives
you both values with one-click copy, plus a `UrlFetchApp` snippet per HTTP method. Keep them
together: the key only means something to this deployment.

## 3. Test it

```bash
curl "https://script.google.com/macros/s/{deploymentId}/exec?sheet=Posts&apiKey={key}"
```

A JSON body with `data` and pagination metadata means the whole chain works: deployment →
`doGet` → library → Gviz.

## 4. Updating

After the library is rebuilt and pushed (the provider does that), a deployment keeps serving
its pinned version until you change it:

1. **Deploy → Manage deployments** → pencil icon on the current deployment.
2. Version → **New version** → **Deploy**.

> The URL never changes, so no frontend has to be updated.

## 5. Production checklist

- [ ] Deployment type is **Web app**, access is **Anyone** (or Google account)
- [ ] A strong API key is set in Settings
- [ ] `maxFileSize` and `maxUpload` match what your forms expect
- [ ] `debugMode` is `OFF` or `INFO` (not `DATA`)
- [ ] `vars` → _Exclude Sheets_ / _Exclude Headers_ are correct
- [ ] GET, POST create, POST update and POST delete all tested
- [ ] Translation and file upload tested if enabled

## 6. Common issues

| Issue                                     | Fix                                                                                                                                                         |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Endpoint returns HTML, not JSON           | Deployment type must be **Web app** (not API Executable), and the URL must end in `/exec` (not `/dev`).                                                     |
| "You do not have permission"              | Set _Who has access_ to **Anyone**.                                                                                                                         |
| 401 Unauthorized                          | `apiKey` mismatch — compare **⚙ Settings → Deployment** with the request.                                                                                   |
| 404 Sheet not found                       | Sheet name is case-sensitive; generated translation sheets are not directly queryable via `sheet=`.                                                         |
| Code or library updates not taking effect | Editing script files does not update the live `/exec` endpoint. Go to **Deploy → Manage deployments**, click the pencil icon, and deploy a **New version**. |

More: [Troubleshooting](./TROUBLESHOOTING.MD).

---

## See also

- [Your Consumer App](./CONSUMER.MD) — the two files that make this endpoint possible.
- [REST API Reference](./REST_API.MD) — parameters, bodies, error codes.
- [Getting Started](./GETTING_STARTED.MD) — the path from template to first record.
