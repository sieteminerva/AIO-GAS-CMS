# Privacy Policy

**Last Updated:** December 13, 2026

**AIO-GAS-CMS** ("we", "our", or "the Add-on") is committed to protecting your privacy. This Privacy Policy explains how our Google Workspace Add-on and accompanying framework access, use, store, and protect your data.

## 1. Core Privacy Principle: Zero External Data Storage

**AIO-GAS-CMS operates entirely within your own Google account infrastructure.** We do not operate external backend databases to store your content, spreadsheet records, uploaded files, or API keys.

- **Your Spreadsheets:** Remain stored exclusively in your Google Drive.
- **Your Uploaded Files:** Are saved directly to a dedicated folder inside your own Google Drive.
- **Your Settings & API Keys:** Are stored locally inside your script's `PropertiesService` and `CacheService` within your Google account.

## 2. Google User Data We Access & How We Use It

To provide CMS functionality inside Google Sheets, AIO-GAS-CMS requests the following OAuth permissions (scopes):

| Scope                     | Purpose & Usage                                                                                                          |
| :------------------------ | :----------------------------------------------------------------------------------------------------------------------- |
| `spreadsheets`            | Read sheet headers, generate dynamic input forms, read/write records, and manage translation clone sheets.               |
| `drive` / `drive.file`    | Create a dedicated upload folder in your Drive and store files submitted through CMS forms.                              |
| `script.external_request` | Execute read queries via Google Visualization (`Gviz`) endpoints for fast filtering, sorting, and pagination.            |
| `script.container.ui`     | Render native sidebars, modals, and form editors inside the Google Sheets interface.                                     |
| `userinfo.email`          | Record the email address of the active user submitting a record (for audit/ownership columns) and manage access control. |

## 3. Google API Services User Data Policy (Limited Use Disclosure)

AIO-GAS-CMS's use and transfer to any other app of information received from Google APIs will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the **Limited Use requirements**:

- We **do not** sell, rent, or trade your Google user data to third parties.
- We **do not** use your Google user data for advertising, profiling, or marketing purposes.
- We **do not** transfer your data to external servers or AI/ML training pipelines.
- Human access to your data is impossible because all processing occurs client-side or within your own Google Apps Script execution environment.

## 4. Data Retention & Deletion

Because all data resides in your own Google Drive and Google Sheets:

- You retain 100% ownership and control over your data at all times.
- You can delete any record, uploaded file, or the entire spreadsheet directly from your Google Drive at any time.
- Uninstalling the Add-on immediately revokes its access to your Google account. You can also revoke permissions manually via [Google Account Permissions](https://myaccount.google.com/permissions).

## 5. Security

All communications between your browser, Google Sheets, and Google APIs occur over encrypted HTTPS connections managed by Google's infrastructure. When exposing a headless REST API endpoint, access is protected by a user-generated `apiKey` stored in your private Script Properties.

## 6. Changes to This Policy

We may update this Privacy Policy to reflect product improvements or regulatory requirements. Updates will be posted on this page with a revised "Last Updated" date.

## 7. Contact Us

If you have questions about this Privacy Policy or how your data is handled, please contact us via our [Support Page](./SUPPORT.MD) or open an issue on our [GitHub Repository](https://github.com/sieteminerva/AIO-GAS-CMS/issues).
