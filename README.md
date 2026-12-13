# AIO-GAS-CMS — Wiki

The published documentation site for **AIO-GAS-CMS**: turn Google Sheets into a
high-performance headless CMS and REST API — zero hosting, zero servers, zero cost.

**Live site:** https://sieteminerva.github.io/AIO-GAS-CMS/

This repository holds the documentation site only — `index.html` (the AIO-UI shell),
`assets/` (router, styles, screenshots) and `docs/` (the Markdown sources). There is no
build step: the page fetches the `.MD` file for its `#route` and renders it in the browser.

## Start here

| Page                                               | Description                                                 |
| -------------------------------------------------- | ----------------------------------------------------------- |
| [Overview](docs/HOME.MD)                           | Full documentation index, grouped by topic                  |
| [Getting Started](docs/GETTING_STARTED.MD)         | Copy template → run setup → first form → first API call     |
| [Deployment](docs/DEPLOYMENT.MD)                   | Deploy to Google Apps Script, clasp, web app configuration  |
| [Architecture](docs/ARCHITECTURE.MD)               | Six parts: schema → server → client → bridge → contract     |
| [REST API Reference](docs/REST_API.MD)             | GET/POST, query params, request bodies, error codes         |
| [Input Configuration](docs/INPUT_CONFIGURATION.MD) | Sheet-note JSON schema: `content` + `config` per field type || [CMS GUI](docs/CMS_GUI.MD)                        | Custom menu, settings tabs, forms and modules, with screenshots || [Troubleshooting](docs/TROUBLESHOOTING.MD)         | Common issues and fixes                                     |

The same pages are reachable through the sidebar of the live site, which keeps the
Markdown files as the single source of truth.
