/**
 * Documentation site runtime — no build step.
 *
 * Two CDN globals do the work: `AioUI.HashRouter` owns the `#route` address bar and
 * `AioUI.MarkdownBuilder` renders the page. This file only fetches `nav.json`, fetches the
 * matching `.MD` file and keeps the sidebar in sync. Content stays Markdown on disk, so the
 * repository remains the single source of truth.
 *
 * Links between pages are written as `./FILE.MD`; they are intercepted and routed instead
 * of triggering a raw file download. URLs are extension-less and lower-case
 * (`./GETTING_STARTED.MD` → `#getting-started`), which is also what `nav.json` lists.
 */
(function () {
  "use strict";

  var UI = globalThis.AioUI;
  var mainEl = document.getElementById("docs");
  var navEl = document.getElementById("nav");
  var toggleEl = document.getElementById("nav-toggle");

  if (!UI || !UI.HashRouter || !UI.MarkdownBuilder) {
    mainEl.textContent = "AIO-UI failed to load. Check the CDN connection and reload.";
    return;
  }

  var NAV_URL = "./nav.json";
  var DEFAULT_ROUTE = "home";
  var DOC_LINK = /^\.?\/?([A-Za-z0-9 _-]+)\.md(?:#(.*))?$/i;
  var EXTERNAL = /^[a-z][a-z0-9+.-]*:/i;

  /** route id → `{ label, route, file }` */
  var pages = new Map();
  var config = { default: DEFAULT_ROUTE, groups: [] };
  var router = null;
  var ticket = 0;

  /** `GETTING_STARTED.MD` → `getting-started` */
  function routeOf(file) {
    return String(file)
      .replace(/\.md$/i, "")
      .trim()
      .toLowerCase()
      .replace(/[\s_]+/g, "-");
  }

  function closeNav() {
    document.body.classList.remove("nav-open");
    toggleEl.setAttribute("aria-expanded", "false");
  }

  function markActive(route) {
    Array.prototype.forEach.call(navEl.querySelectorAll("a[data-route]"), function (link) {
      if (link.dataset.route === route) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function buildNav() {
    var fragment = document.createDocumentFragment();

    config.groups.forEach(function (group) {
      var heading = document.createElement("h2");
      heading.className = "nav-group";
      heading.textContent = group.title;
      fragment.appendChild(heading);

      var list = document.createElement("ul");
      group.items.forEach(function (item) {
        var route = item.route || routeOf(item.file);
        pages.set(route, { label: item.label, route: route, file: item.file });

        var entry = document.createElement("li");
        var link = document.createElement("a");
        link.href = "#" + route;
        link.textContent = item.label;
        link.dataset.route = route;
        link.addEventListener("click", function (event) {
          event.preventDefault();
          go(route);
        });
        entry.appendChild(link);
        list.appendChild(entry);
      });
      fragment.appendChild(list);
    });

    navEl.replaceChildren(fragment);
  }

  function go(route) {
    closeNav();
    if (router) router.navigate(route);
  }

  /** Converts `./PAGE.MD` links inside rendered Markdown into hash routes. */
  function bindLinks(article) {
    Array.prototype.forEach.call(article.querySelectorAll("a[href]"), function (link) {
      var href = link.getAttribute("href") || "";

      if (EXTERNAL.test(href)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        return;
      }

      var match = DOC_LINK.exec(href);
      if (!match) return;

      var route = routeOf(match[1]);
      if (!pages.has(route)) return;

      link.addEventListener("click", function (event) {
        event.preventDefault();
        go(route);
      });
    });
  }

  function showError(page, error) {
    var message = new UI.MessageBuilder({ persist: true, type: "warning", id: "docs-error" });
    var element = message.prepare({
      header: "Could not load " + page.label,
      message:
        "Requesting " +
        page.file +
        " failed (" +
        (error && error.message ? error.message : String(error)) +
        "). If this page was opened from disk, serve the folder over HTTP instead of file://.",
    });
    mainEl.replaceChildren(element);
  }

  async function render(state) {
    var mine = ++ticket;
    var route = state && pages.has(state.route) ? state.route : config.default;
    var page = pages.get(route);

    if (!page) {
      mainEl.textContent = "No documentation pages were listed in nav.json.";
      return;
    }

    markActive(route);
    document.title = page.label + " · AIO Sheets CMS";
    mainEl.setAttribute("aria-busy", "true");

    try {
      var response = await fetch("./" + page.file, { cache: "no-cache" });
      if (!response.ok) throw new Error(response.status + " " + response.statusText);
      var source = await response.text();
      if (mine !== ticket) return;

      var article = new UI.MarkdownBuilder({ themeId: "default" }).create({
        content: { source: source },
        config: { copy: true },
      });
      bindLinks(article);
      mainEl.replaceChildren(article);

      window.scrollTo(0, 0);
      mainEl.focus({ preventScroll: true });
    } catch (error) {
      if (mine !== ticket) return;
      showError(page, error);
      document.title = "Not found · AIO Sheets CMS";
    } finally {
      if (mine === ticket) mainEl.setAttribute("aria-busy", "false");
    }
  }

  function onRoute(state) {
    return render(state);
  }

  async function boot() {
    try {
      var response = await fetch(NAV_URL, { cache: "no-cache" });
      if (!response.ok) throw new Error(response.status + " " + response.statusText);
      config = await response.json();
    } catch (error) {
      navEl.replaceChildren();
      mainEl.textContent = "Could not load nav.json. Serve the wiki folder over HTTP and reload.";
      return;
    }

    buildNav();

    router = new UI.HashRouter({
      defaultRoute: config.default || DEFAULT_ROUTE,
      initialTheme: "default",
      validRoutes: Array.from(pages.keys()),
      onRouteChanged: onRoute,
    });

    // The router only listens for `hashchange`; the initial address bar is parsed here.
    render(router.parseUrlHash());
  }

  if (toggleEl) {
    toggleEl.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggleEl.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeNav();
  });

  boot();
})();
