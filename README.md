# AIO-GAS-CMS — Wiki

**AIO-GAS-CMS** turns a Google Sheet into a real CMS: a native-feeling data-entry app inside
the spreadsheet, plus a headless REST API that any website can read. No server to rent, no
database to provision, no hosting bill — the spreadsheet you already have is the database,
the file storage and the admin panel.

**Live site:** https://sieteminerva.github.io/AIO-GAS-CMS/

## Why people use it

**Zero OPEX for the database tier.** There is no Postgres to patch, no container to keep
alive, no monthly line item. The data lives in a Google Sheet on your own Drive, under your
own account, with Google's own backup, sharing and revision history attached to it. For a
small business site, an internal tool, a prototype or a personal project, the most expensive
part of the stack is the part you no longer pay for.

**Forms are generated, not written.** Create a table, type the column headers, and the data
entry form already exists — labels, types, required markers and layout included. There is no
form-building step, no markup, no component library to learn. Add a column and the form grows
on the next refresh.

**The form editor lives at runtime.** Opening the Form Editor in the sidebar lets you change a
field's type, placeholder, options, validation and layout directly against the live sheet. The
change is stored in the header note, so it applies to the form, the REST API and any future
consumer at once — no redeploy, no migration file.

**It feels native, because it is native.** Sidebars and modals are rendered by Google Sheets
itself, matching its menus, dialogs and keyboard behaviour. Users do not install anything,
learn a new URL, or remember another password.

**The REST API is fast by construction.** Reads are compiled into Google Visualization (Gviz)
queries, so filtering, sorting and pagination happen on Google's side. A page of 20 rows costs
a page of 20 rows — the server never pulls thousands of rows into Apps Script just to slice
them in memory.

**The rest comes for free:**
- **The schema is a header note** — one JSON note per column, so there is no model layer and
  no migration history to maintain.
- **Uploads land in Drive** — files are stored in a folder you own, with configurable count and
  size limits, and links that outlive the app.
- **Translation is a setting** — pick a source and target language and the CMS clones sheets
  per language; visitors request them with `?lang=`.
- **Any frontend works** — React, Astro, plain HTML, a mobile app: the contract is one JSON
  response, not a template.
- **Upgrades happen in one place** — the core is a private Apps Script library, so a fix
  reaches every consumer that depends on it without anyone re-copying code.
- **Access uses what you already control** — Google accounts, Sheet sharing and Developer
  Metadata, not a parallel user table.

## Honest limits

Everything above is bounded by **Google Apps Script quotas**: execution time per call, daily
trigger runtime, concurrent executions, Drive storage and the shared Google backend. The
spreadsheet UI also cannot run long background jobs, and a Gviz read can trail a very fresh
write by a moment.

For a small application, a prototype or personal tooling this is more than enough — it is
thousands of requests a day of headroom. If you are planning a high-traffic product with
heavy reporting, long batch jobs or strict read-after-write guarantees, Apps Script is the
wrong substrate and this project will not pretend otherwise.

## Documentation

| Start here | |
| --- | --- |
| [Getting Started](docs/GETTING_STARTED.MD) | Copy the template, run setup, enter your first record |

| Use the CMS | |
| --- | --- |
| [The App](docs/GUIDE.MD) | Menu, forms, form editor, settings tabs and modules, with screenshots |
| [Fields & Form Editor](docs/FIELDS.MD) | Configure a column without touching JSON |
| [Settings](docs/SETTINGS_REFERENCE.MD) | Every stored setting explained |
| [Translation](docs/TRANSLATION.MD) | Auto-translate and `?lang=` |
| [File Upload](docs/FILE_UPLOAD.MD) | Drive storage, limits, download URLs |
| [Troubleshooting](docs/TROUBLESHOOTING.MD) | Common issues and fixes |

| Build with the API | |
| --- | --- |
| [Your Consumer App](docs/CONSUMER.MD) | The two files you own, `initialize`, proxies, menu triggers |
| [CORE API](docs/API.MD) | `CORE` methods and menu-trigger actions |
| [REST API Reference](docs/REST_API.MD) | GET/POST, query params, bodies, error codes |
| [Cheat Sheet](docs/CHEATSHEET.MD) | Copy-paste curl examples |
| [Deploy as Web App](docs/DEPLOY_APP.MD) | Publishing the endpoint and API key |

| Reference | |
| --- | --- |
| [Input Configuration](docs/INPUT_CONFIGURATION.MD) | The full `content` + `config` note schema |

| Maintainers | |
| --- | --- |
| [How It Works](docs/internal/ARCHITECTURE.MD) | Six-part request flow across both runtimes |
| [Server](docs/internal/SERVER.MD) / [Client](docs/internal/CLIENT.MD) | Internals, container, controllers |
| [Build System](docs/internal/BUILD.MD) / [Building the Library](docs/internal/BUILD_LIBRARY.MD) | Vite pipeline, clasp, push |
| [Module Development](docs/internal/MODULE_DEVELOPMENT.MD) | Writing an extension library |
| [Dashboard Builder](docs/internal/DASHBOARD.MD) | Registry and chart refresh |

## Repository layout

This repository holds the documentation site only — `index.html` (the AIO-UI shell),
`assets/` (router, nav, styles, screenshots) and `docs/` (the Markdown sources, with
maintainer pages isolated under `docs/internal/`). There is no build step: the page fetches
the `.MD` file for its `#route` and renders it in the browser. Deleting `docs/internal/` and
its `nav.json` group removes every maintainer page in one move; no public page links into it.
