# AIO-GAS-CMS — Wiki

**AIO-GAS-CMS** turns a Google Sheet into a real CMS: a native-feeling data-entry app inside
the spreadsheet, plus a headless REST API that any website can read. No server to rent, no
database to provision, no hosting bill — the spreadsheet you already have is the database,
the file storage and the admin panel.

![Forms and the Form Editor running inside Google Sheets](assets/images/form-editor_sidebar_1.png)

**Live site:** https://sieteminerva.github.io/AIO-GAS-CMS/

## Using this repository

This repository is the **documentation site**, not the installer. You do not clone it to run
the CMS. To start using AIO-GAS-CMS, copy the prepared template — it brings the spreadsheet,
the bound Apps Script project and the core library with it — then follow
[Getting Started](https://sieteminerva.github.io/AIO-GAS-CMS/#getting-started).

The core itself is a **private Apps Script library**: it is referenced as a versioned
dependency inside the copied project, not vendored into this repository. That is why the
source you see here is Markdown and site assets only. Developers who want to pin or audit the
library attach it in _Project Settings → Libraries_ (see
[Your Consumer App](https://sieteminerva.github.io/AIO-GAS-CMS/#consumer)).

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

| Start here                                                                     |                                                       |
| ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| [Getting Started](https://sieteminerva.github.io/AIO-GAS-CMS/#getting-started) | Copy the template, run setup, enter your first record |

| Use the CMS                                                                |                                                                       |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [The App](https://sieteminerva.github.io/AIO-GAS-CMS/#guide)               | Menu, forms, form editor, settings tabs and modules, with screenshots |
| [Fields & Form Editor](https://sieteminerva.github.io/AIO-GAS-CMS/#fields) | Configure a column without touching JSON                              |
| [Settings](https://sieteminerva.github.io/AIO-GAS-CMS/#settings-reference) | Every stored setting explained                                        |
| [Translation](https://sieteminerva.github.io/AIO-GAS-CMS/#translation)     | Auto-translate and `?lang=`                                           |
| [File Upload](https://sieteminerva.github.io/AIO-GAS-CMS/#file-upload)     | Drive storage, limits, download URLs                                  |

| Build with the API                                                          |                                                             |
| --------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [Your Consumer App](https://sieteminerva.github.io/AIO-GAS-CMS/#consumer)   | The two files you own, `initialize`, proxies, menu triggers |
| [CORE API](https://sieteminerva.github.io/AIO-GAS-CMS/#api)                 | `CORE` methods and menu-trigger actions                     |
| [REST API Reference](https://sieteminerva.github.io/AIO-GAS-CMS/#rest-api)  | GET/POST, query params, bodies, error codes                 |
| [Cheat Sheet](https://sieteminerva.github.io/AIO-GAS-CMS/#cheatsheet)       | Copy-paste curl examples                                    |
| [Deploy as Web App](https://sieteminerva.github.io/AIO-GAS-CMS/#deploy-app) | Publishing the endpoint and API key                         |

| Reference                                                                              |                                           |
| -------------------------------------------------------------------------------------- | ----------------------------------------- |
| [Input Configuration](https://sieteminerva.github.io/AIO-GAS-CMS/#input-configuration) | The full `content` + `config` note schema |

| Help                                                                           |                                                 |
| ------------------------------------------------------------------------------ | ----------------------------------------------- |
| [Support & Contact](https://sieteminerva.github.io/AIO-GAS-CMS/#support)       | Self-service links, bug reports, direct contact |
| [Troubleshooting](https://sieteminerva.github.io/AIO-GAS-CMS/#troubleshooting) | Common issues and fixes                         |

| Legal                                                                 |                                                 |
| --------------------------------------------------------------------- | ----------------------------------------------- |
| [Privacy Policy](https://sieteminerva.github.io/AIO-GAS-CMS/#privacy) | What is accessed, where data lives, deletion    |
| [Terms of Service](https://sieteminerva.github.io/AIO-GAS-CMS/#terms) | Responsibilities, quotas, warranties, liability |

| Maintainers                                                                                                                                           |                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| [How It Works](https://sieteminerva.github.io/AIO-GAS-CMS/#architecture)                                                                              | Six-part request flow across both runtimes |
| [Server](https://sieteminerva.github.io/AIO-GAS-CMS/#server) / [Client](https://sieteminerva.github.io/AIO-GAS-CMS/#client)                           | Internals, container, controllers          |
| [Build System](https://sieteminerva.github.io/AIO-GAS-CMS/#build) / [Building the Library](https://sieteminerva.github.io/AIO-GAS-CMS/#build-library) | Vite pipeline, clasp, push                 |
| [Module Development](https://sieteminerva.github.io/AIO-GAS-CMS/#module-development)                                                                  | Writing an extension library               |
| [Dashboard Builder](https://sieteminerva.github.io/AIO-GAS-CMS/#dashboard)                                                                            | Registry and chart refresh                 |

## Repository layout

This repository holds the documentation site only — `index.html` (the AIO-UI shell),
`assets/` (router, nav, styles, screenshots) and `docs/` (the Markdown sources, with
maintainer pages isolated under `docs/internal/`). There is no build step: the page fetches
the `.MD` file for its `#route` and renders it in the browser. Deleting `docs/internal/` and
its `nav.json` group removes every maintainer page in one move; no public page links into it.
