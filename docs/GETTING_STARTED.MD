# Getting Started

Have your CMS running in less than 3 minutes.

> **Two ways in.** If you only want the spreadsheet app — forms, settings, modules — follow
> the five steps below and stop at Step 4. If you also need a website to read the data, Step 5
> publishes the endpoint; [Your Consumer App](./CONSUMER.MD) explains the two files behind it.

---

## Step 1: Copy the Template

Create your own copy of the CMS spreadsheet. This places the spreadsheet and all Apps Script files into your Google Drive:

> 👉 [**Click here to copy the template**](https://docs.google.com/spreadsheets/d/11S9ofe9OQdvOGvhoIoRb1Xl2toQ33WqfBckTFXkubHE/copy)

This creates:

- A Google Sheet (your database)
- A bound Apps Script project (your server)
- Automatic Google Drive folder (your file storage)

> **Privacy & ownership.** Your copied spreadsheet, its bound script and the upload folder live
> entirely inside your own Google Drive. The provider of the framework has no access to your
> files, your rows or your API key. Full detail: [Privacy Policy](./PRIVACY.MD).

---

## Step 2: Run the Setup

> **Wait a few seconds.** A fresh copy can take 5–10 seconds before the custom menu appears in
> the toolbar. If it is still missing, refresh the tab.

Once the spreadsheet loads, look for the custom menu in the toolbar:

> **📂 Google Sheets CMS → ⚠️ SETUP REQUIRED → Click to Configure**

> **Google will warn you the first time.** The script runs under your own account as an
> unverified personal project, so Google shows a _“Google hasn't verified this app”_ screen.
> That is expected: click **Advanced → Go to AIO-GAS-CMS (unsafe) → Allow** to let the script
> manage the spreadsheet and its Drive folder.

The setup wizard automatically:

1. **Generates a Drive folder** — dedicated folder for file uploads
2. **Stores configuration** — writes `spreadsheetId`, `scriptId`, and default settings to Script Properties
3. **Creates the `vars` system sheet** — a configuration table with:
   - `Exclude Sheets` — sheets hidden from forms (pre-populated with `vars` and `Sheet1`)
   - `Exclude Headers` — columns hidden from forms (pre-populated with `UUID`, `timestamp`)
   - `Priority Level` — sheet ordering in the sidebar
4. **Pre-warms the cache** — scans all sheet headers and stores them for instant sidebar loading

After setup, the menu changes to:

> **📂 Google Sheets CMS → 📑 Forms → 📝 Input Data**

---

## Step 3: Create Your First Table

1. Rename `Sheet1` to `Posts` (or any name you prefer)
2. Add headers in row 1: `Title`, `Category`, `Content`
3. The system auto-creates a `UUID` column and `Timestamp` column automatically

---

## Step 4: Submit Your First Record

1. Open **📂 Google Sheets CMS → 📑 Forms → 📝 Input Data**
2. Select `Posts` from the sheet dropdown
3. Fill in the form fields
4. Click **Submit**

The record appears in your `Posts` sheet with auto-generated UUID and timestamp.

---

## Step 5 (optional): Make Your First API Call

Skip this step if you only use the spreadsheet.

> **Deploy first.** The endpoint below only answers after the project is deployed as a
> **Web App** — otherwise Google returns an HTML authorisation page or a 404. See
> [Deploy as Web App](./DEPLOY_APP.MD) and Google's
> [web app guide](https://developers.google.com/apps-script/guides/web).

Open the Settings sidebar and copy your Deployment URL + API Key, then:

```bash
curl "https://script.google.com/macros/s/{deploymentId}/exec?sheet=Posts&apiKey={your-api-key}"
```

Or continue to [REST API Reference](./REST_API.MD) for the full API documentation.

---

## Optional: Configure Settings

Navigate to **📂 Google Sheets CMS → ⚙️ Settings** to customize:

- **Auto-Translate** — pick source and target languages
- **Translatable Columns** — choose which columns to translate
- **Upload Limits** — set max file size and max upload count
- **API Key** — secure your API with a key (auto-generated)
- **Debug Mode** — `OFF`, `MINIMAL`, or `DATA` (includes console telemetry)

See [Settings Reference](./SETTINGS_REFERENCE.MD) for every option.

---

## Next Steps

- [The App](./GUIDE.MD) — the menu, forms, settings tabs and modules, with screenshots
- [Fields & Form Editor](./FIELDS.MD) — change a field without touching JSON
- [REST API Reference](./REST_API.MD) — integrate with your frontend
- [Input Configuration](./INPUT_CONFIGURATION.MD) — customize form fields
- [Translation](./TRANSLATION.MD) — set up auto-translate for multilingual sites
- [File Upload](./FILE_UPLOAD.MD) — accept file attachments
- [Deploy as Web App](./DEPLOY_APP.MD) — publish the endpoint for production
