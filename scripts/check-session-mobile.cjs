// Optional, isolated browser checks after the dashboard build. Use Playwright
// with Chromium + WebKit installed. All requests use synthetic fixtures.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const origin = "https://dashboard.test";
const root = path.resolve(__dirname, "../dist");
const stats = { error: 0, warning: 0 };
const site = {
  id: 1,
  name: "Headquarters",
  agent_count: 2,
  failing_checks: stats,
};
const clients = [{ ...site, name: "Test Company", sites: [site] }];
const agents = ["ALPHA", "BRAVO"].map((hostname, i) => ({
  id: i + 1,
  agent_id: "test-asset-identifier-" + i,
  hostname,
  client: 1,
  site: 1,
  client_name: "Test Company",
  site_name: site.name,
  status: i ? "offline" : "online",
  monitoring_type: "workstation",
  plat: "windows",
  version: "2.12.0.15",
  operating_system: "Windows 11 Pro 24H2",
  checks: stats,
  disks: [],
  cpu_model: ["Test CPU"],
  make_model: "Example Model",
  logged_username: "Operator",
  public_ip: "192.0.2.2",
  local_ips: "192.0.2.1",
  last_seen: new Date().toISOString(),
  boot_time: Math.floor(Date.now() / 1000),
  total_ram: "16 GB",
}));
const dashboard = {
  dark_mode: true,
  dash_info_color: "info",
  dash_positive_color: "positive",
  dash_negative_color: "negative",
  dash_warning_color: "warning",
  loading_bar_color: "red",
  clear_search_when_switching: true,
  default_agent_tbl_tab: "mixed",
  client_tree_sort: "alphafail",
  client_tree_splitter: 20,
  trmm_version: "1.6.1",
  onyst_trmm_version: "1.6.1.12",
  latest_trmm_ver: "1.6.1",
  date_format: "MMM-DD-YYYY - HH:mm",
  hosted: false,
};

function fixture(url) {
  if (url === "/v2/checkcreds/") return { totp: true };
  if (url === "/v2/login/")
    return { username: "Test", token: "synthetic-login" };
  if (url.endsWith("/config/"))
    return { data: { socialaccount: { providers: [] } } };
  if (url === "/core/dashinfo/") return dashboard;
  if (url === "/clients/") return clients;
  if (url === "/agents/") return agents;
  if (url.endsWith("/windows-overview/"))
    return { report: {}, records: [], state: "unmanaged", operator: false };
  if (url.endsWith("/activity/"))
    return { results: [], observations: [], next: null };
  if (url.endsWith("/asset-errors/")) return { events: [] };
  if (url.startsWith("/agents/test-asset-identifier-")) return agents[0];
  return [];
}
async function create(browser, width, height, initial = {}) {
  const touch = width <= 1100;
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8500);
  const state = {
    page,
    context,
    requests: [],
    docs: [],
    errors: [],
    probes: 0,
    ttl: 120,
    ...initial,
  };
  page.on("pageerror", (e) => state.errors.push(e.stack || e.message));
  await context.routeWebSocket("**/*", () => {});
  await context.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin) return route.abort();
    const pathname = url.pathname;
    if (req.isNavigationRequest()) {
      state.docs.push(pathname);
      return route.fulfill({ path: path.join(root, "index.html") });
    }
    if (pathname === "/env-config.js")
      return route.fulfill({
        contentType: "application/javascript",
        body: 'window._env_={PROD_URL:"' + origin + '/api"};',
      });
    if (pathname.startsWith("/api/")) {
      const key = pathname.slice(4);
      state.requests.push(key);
      if (key === "/accounts/session/") {
        state.probes++;
        if (state.html)
          return route.fulfill({
            contentType: "text/html",
            body: "<html>Login</html>",
          });
        if (state.hold) await state.hold;
        if (state.status)
          return route.fulfill({ status: state.status, json: {} });
        return route.fulfill({
          json: { authenticated: true, expires_in: state.ttl },
        });
      }
      if (state.rejectData && key === "/agents/")
        return route.fulfill({ status: 401, json: {} });
      return route.fulfill({ json: fixture(key) });
    }
    const file = path.resolve(root, "." + pathname);
    if (
      file.startsWith(root + path.sep) &&
      fs.existsSync(file) &&
      fs.statSync(file).isFile()
    )
      return route.fulfill({ path: file });
    return route.fulfill({ status: 404, body: "" });
  });
  await context.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("access_token", "synthetic");
      localStorage.setItem("user_name", "Test");
      sessionStorage.setItem("seeded", "yes");
    }
    new MutationObserver(() => {
      if (document.querySelector(".trmm-shell,.fleet-page,.agent-page"))
        sessionStorage.setItem("mounted", "yes");
    }).observe(document, { childList: true, subtree: true });
  });
  return state;
}
async function photo(s, name) {
  if (process.env.QA_OUT)
    await s.page.screenshot({
      path: path.join(
        process.env.QA_OUT,
        s.page.context().browser().browserType().name() + "-" + name + ".png",
      ),
      timeout: 3500,
    });
}
async function runCase(browser, w, h, name, fn, initial) {
  const s = await create(browser, w, h, initial);
  try {
    await fn(s);
    assert.deepEqual(s.errors, []);
    console.log("PASS", browser.browserType().name(), w, h, name);
  } catch (e) {
    console.error(
      "FAILED",
      name,
      s.docs,
      s.requests.slice(-13),
      s.errors.slice(0, 3),
      await s.page
        .locator("body")
        .innerText({ timeout: 1500 })
        .then((t) => t.slice(0, 380))
        .catch(() => ""),
    );
    await photo(s, "fail-" + name).catch(() => {});
    throw e;
  } finally {
    await s.context.close();
  }
}
async function login(s) {
  await s.page.locator(".trmm-login input").first().waitFor();
  assert.equal(new URL(s.page.url()).pathname, "/login");
  assert.equal(
    await s.page.evaluate(() => localStorage.getItem("access_token")),
    null,
  );
  assert(!s.docs.includes("/expired"));
}
async function show(s) {
  await s.page.goto(origin);
  await s.page.getByText("ALPHA", { exact: true }).first().waitFor();
}
async function fit(s, selector) {
  const result = await s.page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return [
        Math.round(rect.left),
        Math.round(rect.right),
        Math.round(rect.top),
        Math.round(rect.bottom),
        innerWidth,
        innerHeight,
        document.documentElement.scrollWidth,
      ];
    });
  const [left, right, top, bottom, width, height, doc] = result;
  assert(
    left >= -1 &&
      right <= width + 1 &&
      top >= -1 &&
      bottom <= height + 1 &&
      right > left &&
      bottom > top &&
      doc <= width + 1,
    selector + " " + result,
  );
}
async function run(engine) {
  const browser = await engine.launch({ headless: true });
  try {
    await runCase(
      browser,
      320,
      640,
      "stale",
      async (s) => {
        const { page } = s;
        const latch = Promise.withResolvers();
        s.hold = latch.promise;
        await page.goto(origin + "/agents/test-asset-identifier-0");
        await page.waitForFunction(() => document.readyState === "complete");
        assert(!(await page.evaluate(() => sessionStorage.getItem("mounted"))));
        latch.resolve();
        await login(s);
        assert(!(await page.evaluate(() => sessionStorage.getItem("mounted"))));
        assert(!s.requests.some((r) => /^\/(agents|core|clients)\//.test(r)));
        assert.equal(s.probes, 1);
        await fit(s, ".trmm-login input");
        await photo(s, "login");
      },
      { status: 401 },
    );
    await runCase(
      browser,
      390,
      844,
      "proxy-login",
      async (s) => {
        await s.page.goto(origin);
        await login(s);
        assert(
          !(await s.page.evaluate(() => sessionStorage.getItem("mounted"))),
        );
      },
      { html: true },
    );
    await runCase(
      browser,
      320,
      640,
      "two-factor",
      async (s) => {
        const { page } = s;
        await page.goto(origin);
        await login(s);
        s.status = 0;
        await page.getByLabel("Username").fill("Test");
        await page.getByLabel("Password", { exact: true }).fill("fixture");
        await page.getByRole("button", { name: "Login" }).tap();
        await page.locator(".q-dialog input").fill("123456");
        await fit(s, ".q-dialog input");
        await page.getByRole("button", { name: "Submit" }).tap();
        await page.locator(".fleet-asset-open").first().waitFor();
        assert(s.probes >= 2);
        await page.getByLabel("Account menu").tap();
        await page.getByText("Logout", { exact: true }).tap();
        await login(s);
        assert(s.requests.includes("/logout/"));
      },
      { status: 401 },
    );
    await runCase(browser, 390, 844, "outage", async (s) => {
      const { page } = s;
      await show(s);
      s.status = 503;
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      await page.locator("#session-screen button").first().waitFor();
      assert(!(await page.locator(".trmm-shell").isVisible()));
      s.status = 0;
      await page.getByText("Retry", { exact: true }).tap();
      await page.locator(".fleet-asset-open").first().waitFor();
      assert(s.probes >= 3);
    });
    await runCase(browser, 390, 844, "revoked", async (s) => {
      await show(s);
      s.rejectData = true;
      await s.page.getByLabel("Refresh dashboard").tap();
      await login(s);
    });
    await runCase(browser, 390, 844, "other-tab", async (s) => {
      await show(s);
      const tab = await s.context.newPage();
      await tab.route("**/*", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: "<html>Other tab</html>",
        }),
      );
      await tab.goto(origin);
      await tab.evaluate(() => localStorage.removeItem("access_token"));
      await login(s);
    });
    await runCase(
      browser,
      390,
      844,
      "expiry",
      async (s) => {
        await show(s);
        s.ttl = 120;
        await s.page.evaluate(() => window.dispatchEvent(new Event("focus")));
        await login(s);
        assert(s.requests.includes("/logout/"));
      },
      { ttl: 5 },
    );
    await runCase(browser, 390, 844, "restore", async (s) => {
      await show(s);
      const { page } = s;
      await page.getByLabel("Account menu").tap();
      await page.getByText("Logout", { exact: true }).waitFor();
      const latch = Promise.withResolvers();
      s.hold = latch.promise;
      s.status = 401;
      await page.evaluate(() => {
        window.dispatchEvent(
          new PageTransitionEvent("pagehide", { persisted: true }),
        );
        window.dispatchEvent(
          new PageTransitionEvent("pageshow", { persisted: true }),
        );
      });
      await page.locator("#session-screen").waitFor();
      assert(!(await page.locator(".trmm-shell").isVisible()));
      assert(!(await page.getByText("Logout", { exact: true }).isVisible()));
      latch.resolve();
      await login(s);
    });
    for (const [w, h] of [
      [390, 844],
      [320, 640],
      [844, 390],
      [768, 1024],
      [1440, 900],
    ]) {
      await runCase(browser, w, h, "dashboard-" + w, async (s) => {
        await show(s);
        const { page } = s;
        await photo(s, "assets-" + w);
        if (w > 1100) {
          assert.equal(await page.locator(".fleet-nav").count(), 0);
          await fit(s, ".fleet-filters");
          return;
        }
        await fit(s, ".fleet-nav");
        await fit(s, ".fleet-asset-open");
        await fit(s, ".fleet-search input");
        await fit(s, ".trmm-toolbar [aria-label='Account menu']");
        await fit(s, ".fleet-filebar .q-btn-group");
        const nav = page.locator(".fleet-nav");
        await nav.getByText("Clients").tap();
        await page.getByLabel("Actions for Test Company").tap();
        await page
          .locator(".q-menu")
          .getByText("Edit", { exact: true })
          .waitFor();
        await page.touchscreen.tap(10, 15);
        await page.locator(".q-menu").first().waitFor({ state: "hidden" });
        await page
          .locator(".q-tree")
          .getByText("Test Company", { exact: false })
          .first()
          .tap();
        const input = page.locator(".fleet-search input");
        await input.fill("ALPHA");
        await page
          .locator(".fleet-asset-open")
          .filter({ hasText: "BRAVO" })
          .waitFor({ state: "hidden" });
        await page.getByLabel("Select all matching assets").tap();
        assert.equal(
          await page.getByLabel("Select ALPHA").getAttribute("aria-checked"),
          "true",
        );
        await input.fill("");
        await page.getByLabel("Select BRAVO").waitFor();
        assert.equal(
          await page.getByLabel("Select BRAVO").getAttribute("aria-checked"),
          "false",
        );
        await page.locator(".fleet-list-actions").getByText("Columns").tap();
        await page.locator(".agents-tbl-sticky thead").waitFor();
        if (w === 390) {
          await page
            .locator(".agents-tbl-sticky .column-filter-button")
            .first()
            .tap();
          await page.locator(".column-filter-form").waitFor();
          await fit(s, ".column-filter-form");
          await page.touchscreen.tap(10, 15);
          await page.locator(".q-menu").first().waitFor({ state: "hidden" });
        }
        await page
          .locator(".fleet-list-actions")
          .getByText("List", { exact: true })
          .tap();
        await page.getByLabel("Actions for ALPHA").tap();
        await page.locator(".q-menu").first().waitFor();
        await page.touchscreen.tap(10, 15);
        await page.locator(".q-menu").first().waitFor({ state: "hidden" });
        await page
          .locator(".fleet-asset-open")
          .filter({ hasText: "ALPHA" })
          .tap();
        await page.locator(".trmm-summary").waitFor();
        await fit(s, ".trmm-summary > .q-bar");
        await photo(s, "details-" + w);
        const last = page
          .locator(".trmm-summary")
          .locator("button:visible")
          .last();
        await last.scrollIntoViewIfNeeded();
        await fit(s, ".fleet-nav");
        assert(
          await last.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.bottom <=
              document.querySelector(".fleet-nav").getBoundingClientRect().top +
                1
            );
          }),
          "Last action obscured",
        );
        if (w === 320 || w === 768) {
          await page.getByText("View Full Activity", { exact: true }).tap();
          await page.getByLabel("Close activity").waitFor();
          await fit(s, ".q-dialog .q-card");
          await page.getByLabel("Close activity").tap();
          await page.locator(".q-dialog").first().waitFor({ state: "hidden" });
        }
        await nav.getByText("Assets").tap();
        await page.locator(".fleet-asset-open").first().waitFor();
        if (w === 390) {
          await page.setViewportSize({ width: 844, height: 390 });
          await page.waitForFunction(
            () =>
              document.querySelector(".fleet-nav").getBoundingClientRect()
                .bottom <= 390,
          );
          await fit(s, ".fleet-nav");
          await fit(s, ".fleet-asset-open");
        }
      });
    }
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const e of [chromium, webkit]) await run(e);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
