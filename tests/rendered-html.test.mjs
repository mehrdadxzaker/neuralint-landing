import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the research and maker portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Reasoning models \| Neural Intelligence Labs<\/title>/);
  assert.match(html, /<h1>Reasoning models<\/h1>/);
  assert.match(html, /We’re building AI models that learn from experience and improve their own reasoning\./);
  assert.doesNotMatch(html, /Independent AI research/i);
  assert.match(html, /<span>Proper Persian typography<\/span>/);
  assert.match(html, /published Persian models/);
  assert.match(html, /Maker(?:&apos;|&#x27;|')s portfolio/i);
  assert.match(html, /<a class="business-link" href="\/compliance\/">Compliance<\/a>/);
  for (const label of ["Primary navigation", "Mobile navigation"]) {
    const nav = html.match(new RegExp('<nav[^>]*aria-label="' + label + '"[^>]*>([\\s\\S]*?)</nav>'))?.[1];
    assert.match(nav, /href="\/compliance\/">Compliance<\/a>/, label);
  }
  assert.match(html, /<h3><a href="\/compliance\/">NeuralInt Compliance<\/a><\/h3>/);
  assert.match(html, /San Francisco \+ Chicago/);
  assert.match(html, /aria-label="Dark mode"/);
  assert.match(html, /aria-pressed="true"/);
  assert.match(html, /\/mehrdad-zaker-portrait-840\.webp/);
  assert.match(html, /Personal site &amp; writing/);
  const research = html.match(/<section\b[^>]*id="programs"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(research, "Research section is rendered");
  assert.equal((research.match(/<article class="program">/g) ?? []).length, 3, "Research shows three program cards");
  assert.doesNotMatch(html, /First report in development/);
  assert.match(html, /id="focus"/, "Existing focus links remain valid");

  for (const project of [
    "Persian Ink", "Persian Swipe", "Trailhead: Deep Focus",
    "Lady: Family Routines", "LinkedFull", "Koto", "Open Radio",
  ]) {
    assert.match(html, new RegExp(`>${project}<`));
  }
  assert.doesNotMatch(html, /(?:>Selva<|>RepoFix<|href="\/?#index-case")/);
  assert.ok(html.indexOf('id="portfolio"') < html.indexOf('id="programs"'), "Current projects appear before research");
});

test("homepage lists all published Hugging Face model releases", async () => {
  const html = await (await render()).text();
  const catalog = html.match(/<section\b[^>]*id="models"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(catalog, "Models section is rendered");
  for (const model of ["darab", "genave"]) {
    assert.ok(catalog.includes(`data-model="${model}"`), `Dedicated card for ${model}`);
  }
  assert.equal((catalog.match(/>Original checkpoint</g) ?? []).length, 2);
  assert.equal((catalog.match(/>8-bit MLX</g) ?? []).length, 2);
  assert.equal((catalog.match(/<details class="model-details">/g) ?? []).length, 2);
  assert.match(catalog, /18\/40 vs\. 5\/40/);
  assert.match(catalog, /35\/40 vs\. 20\/40/);
  assert.equal((catalog.match(/<h4>Limitations<\/h4>/g) ?? []).length, 2);
  assert.match(html, /href="#models"/);
  const modelLinks = [...catalog.matchAll(/href="https:\/\/huggingface\.co\/mzakersh\/([^"#]+)"/g)]
    .map((match) => match[1]).sort();
  assert.deepEqual(modelLinks, [
    "Darab-2B", "Darab-2B-MLX-8bit", "Genave-2B", "Genave-2B-MLX-8bit",
  ]);
});

test("homepage projects use real app icons, local product links and the Open Radio mark", async () => {
  const html = await (await render()).text();
  for (const [slug, image] of [
    ["persian-ink", "app-icon-calligraphy.jpg"],
    ["persian-swipe", "app-icon-calligraphy.jpg"],
    ["persian-scan", "app-icon.jpg"],
    ["trailhead", "app-icon.jpg"], ["lady", "app-icon.jpg"],
    ["linkedfull", "app-icon.jpg"],
  ]) {
    assert.ok(html.includes(`/apps/${slug}/${image}`), `App icon for ${slug}`);
    assert.ok(html.includes(`href="/apps/${slug}/"`), `Local product link for ${slug}`);
  }
  assert.match(html, /\/projects\/open-radio-logo\.svg/);
  assert.match(html, /\/projects\/koto-logo\.webp/);
  assert.match(html, /https:\/\/github\.com\/mehrdadxzaker\/Koto/);
  assert.match(html, /https:\/\/github\.com\/mehrdadxzaker\/radiodesk/);
});

test("supports a dark default, persistent theme choices, and narrow mobile layouts", async () => {
  const [toggle, styles, exporter, layout] = await Promise.all([
    readFile(
      new URL("../app/components/ThemeToggle.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(
      new URL("../scripts/export-github-pages.mjs", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(toggle, /localStorage\.setItem\("nil-theme"/);
  assert.match(toggle, /localStorage\.getItem\("nil-theme"\)/);
  assert.match(toggle, /stored === "light" \|\| stored === "dark"/);
  assert.match(toggle, /return "dark"/);
  assert.match(styles, /:root\[data-theme="dark"\]/);
  assert.match(styles, /@media \(max-width: 620px\)/);
  assert.match(styles, /@media \(max-width: 480px\)/);
  assert.match(layout, /data-theme-bootstrap/);
  assert.match(layout, /localStorage\.getItem\("nil-theme"\)/);
  assert.match(exporter, /data-theme-runtime/);
  assert.match(exporter, /localStorage\.setItem\("nil-theme"/);
  assert.match(exporter, /data-theme-bootstrap/);
  assert.match(exporter, /mehrdad-zaker-headshot\.jpeg/);
  assert.match(exporter, /mehrdad-zaker-three-quarter-transparent\.webp/);
  assert.match(exporter, /mehrdad-zaker-portrait-840\.webp/);
});

test("server-renders the researcher profile", async () => {
  const response = await render("/people/mehrdad");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Mehrdad Zaker, Ph\.D\./);
  assert.match(html, /reinforcement-learning/i);
  assert.match(html, /Neural Intelligence Labs/);
  assert.match(html, /San Francisco \+ Chicago/);
  assert.match(html, /\/mehrdad-zaker-portrait-840\.webp/);
  assert.match(html, /Personal site &amp; writing/);
});

test("server-renders the NeuralInt app directory and legal routes", async () => {
  const expectations = [
    ["/apps", /Useful software,[\s\S]*made with care/],
    ["/apps/trailhead/privacy", /Your focus stays yours/],
    ["/apps/trailhead/support", /Keep moving forward/],
    ["/apps/trailhead/review", /A clear path through the app/],
    ["/apps/lady/privacy", /A parent stays in control/],
    ["/apps/lady/support", /Less repeating/],
    ["/apps/lady/review", /Review the real family workflow/],
    ["/apps/persian-ink/privacy", /Google ML Kit operational data/],
    ["/apps/persian-ink", /Download on the App Store/],
    ["/apps/persian-ink/support", /Write, review, insert/],
    ["/apps/persian-ink/review", /Your handwriting\. Persian text/],
    ["/apps/terms", /Clear terms for useful software/],
  ];

  for (const [pathname, pattern] of expectations) {
    const response = await render(pathname);
    assert.equal(response.status, 200, pathname);
    const html = await response.text();
    assert.match(html, pattern, pathname);
    assert.match(html, /mehrdadz@neuralint\.io/, pathname);
  }
});

test("site navigation and app links remain identifiable and keyboard friendly", async () => {
  for (const pathname of ["/", "/apps", "/about", "/fa", "/people/mehrdad"]) {
    const html = await (await render(pathname)).text();
    assert.match(html, /<a\b(?=[^>]*class="wordmark")(?=[^>]*href="\/")/, `${pathname}: NeuralInt logo links home`);
    assert.match(html, /<a\b[^>]*href="#(?:apps-content|main-content|keyboards)"[^>]*>[^<]*(?:Skip to content|رفتن به بخش اصلی)/, `${pathname}: skip link`);
  }
  const directory = await (await render("/apps")).text();
  for (const name of ["Persian Ink", "Persian Swipe", "Trailhead", "Lady"]) {
    assert.ok(directory.includes(`aria-label="Privacy for ${name}"`));
    assert.ok(directory.includes(`aria-label="Support for ${name}"`));
  }
  assert.match(directory, /<bdi\s+lang="fa"\s+dir="rtl">نیم‌فاصله<\/bdi>/);
});

test("static export includes every app policy and review route", async () => {
  const { exportRoutes } = await import("../scripts/site-routes.mjs");
  const routes = (await exportRoutes()).map(route => route.source);

  for (const pathname of [
    "/apps/trailhead/privacy",
    "/apps/trailhead/support",
    "/apps/trailhead/review",
    "/apps/lady/privacy",
    "/apps/lady/support",
    "/apps/lady/review",
    "/apps/persian-ink/privacy",
    "/apps/persian-ink",
    "/apps/persian-ink/support",
    "/apps/persian-ink/review",
    "/apps/terms",
  ]) {
    assert.ok(routes.includes(pathname), pathname);
  }
});

test("the legacy research route redirects to the canonical homepage", async () => {
  const response = await render("/research");
  assert.equal(response.status, 308);
  assert.equal(new URL(response.headers.get("location"), "http://localhost").href, "http://localhost/");
});

test("Persian Ink links to its released App Store app and keeps beta access separate", async () => {
  const html = await (await render("/apps/persian-ink")).text();
  assert.match(html, /<a[^>]*href="https:\/\/apps\.apple\.com\/app\/id6832685437"[^>]*>Download on the App Store<\/a>/);
  assert.doesNotMatch(html, /<button[^>]*disabled[^>]*>Download on the App Store<\/button>/);
  assert.doesNotMatch(html, /Submitted to Apple|Public download opens after approval/);
  assert.match(html, /href="https:\/\/apps\.apple\.com\/app\/testflight\/id899247664"/);
  assert.match(html, /id="beta"/);
  assert.match(html, /redemption code/);
  assert.match(html, /US\$1\.99/);
  const support = await (await render("/apps/persian-ink/support")).text();
  assert.match(support, /href="https:\/\/apps\.apple\.com\/app\/id6832685437"/);
  assert.doesNotMatch(support, /waiting for review|Public download will open after approval/);
  assert.ok(support.indexOf('id="enable"') < support.indexOf('id="model"'));
  assert.match(support, /href="\/apps\/persian-ink\/#beta"/);
  const directory = await (await render("/apps")).text();
  assert.match(directory, /href="https:\/\/neuralint\.io\/apps\/persian-ink\/">Persian Ink<\/a>/);
  assert.match(directory, /<a[^>]*href="https:\/\/apps\.apple\.com\/app\/id6832685437"[^>]*aria-label="Open Persian Ink on the App Store"/);
  const catalog = await (await render("/apps/catalog.json")).json();
  assert.equal(catalog.apps.find(app => app.slug === "persian-ink").availability, "available");
});


test("catalog apps have discoverable product destinations and truthful release data", async () => {
  const response = await render("/apps/catalog.json");
  assert.equal(response.status, 200);
  const catalog = await response.json();
  assert.ok(catalog.apps.length > 0, "The app catalog must not be empty");
  assert.equal(catalog.apps.find(app => app.slug === "lady").priceUSD, 0);
  const slugs = catalog.apps.map(app => app.slug);
  assert.equal(new Set(slugs).size, slugs.length, "App slugs must be unique");
  assert.ok(slugs.every(slug => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)), "App slugs must be URL-safe");
  const home = await (await render("/")).text();
  const directory = await (await render("/apps")).text();
  assert.match(home, /href="(?:https:\/\/neuralint\.io)?\/apps\/?"/, "The homepage links to the app directory");
  for (const app of catalog.apps) {
    assert.ok(directory.includes('href="' + app.url + '"'));
    if (app.slug === "compliance") {
      // These standalone HTML pages are exported separately from App Router.
      const html = await readFile("public/compliance/index.html", "utf8");
      assert.equal(app.availability, "free-tools");
      assert.equal(app.downloadUrl, null);
      assert.equal(app.priceUSD, null);
      assert.equal(app.freeChecks.length, 11);
      assert.ok(home.includes('href="/compliance/"'));
      assert.ok(html.includes('rel="canonical" href="' + app.url + '"'));
      for (const tool of app.freeChecks) assert.ok(html.includes('href="' + new URL(tool.url).pathname + '"'));
      continue;
    }
    const page = await render(new URL(app.url).pathname.replace(/\/$/, ""));
    assert.equal(page.status, 200);
    const html = await page.text();
    const entities = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match => {
      const data = JSON.parse(match[1]); return data["@graph"] ?? [data];
    });
    const entity = entities.find(data => data["@type"] === app.applicationType);
    assert.equal(entity.url, app.url);
    if (app.availability === "preview") {
      assert.ok(html.includes('href="' + app.downloadUrl + '"'));
      assert.equal(entity.installUrl, undefined);
      assert.equal(entity.offers, undefined);
      assert.equal(app.offers, undefined);
    } else if (app.distribution === "direct") {
      assert.equal(entity.installUrl, app.downloadUrl);
      assert.deepEqual(entity.offers.map(o => [o.price, o.priceCurrency, o.url]),
        app.offers.map(o => [o.priceUSD, "USD", o.url]));
    } else if (app.availability === "available") {
      assert.equal(entity.installUrl, app.downloadUrl);
      assert.equal(entity.offers.price, app.priceUSD);
    } else {
      assert.equal(app.downloadUrl, null);
      assert.equal(entity.installUrl, undefined);
      assert.equal(entity.offers, undefined);
    }
  }
  const lady = await (await render("/apps/lady")).text();
  assert.match(lady, /do not start unattended/);
  const linkedfull = await (await render("/apps/linkedfull")).text();
  assert.match(linkedfull, /does not establish a garment/);
});

test("Trailhead pages describe repeat free sessions, one-time Plus, and legacy billing", async () => {
  const responses = await Promise.all(
    ["", "/review", "/support", "/privacy"].map(suffix => render("/apps/trailhead" + suffix)),
  );
  for (const response of responses) assert.equal(response.status, 200);
  const [landing, review, support, privacy] = await Promise.all(responses.map(response => response.text()));

  assert.match(landing, /Repeat focus sessions on one starter trail for free/);
  assert.match(landing, /with no session limit/);
  assert.match(review, /start a second session on the same starter trail/);
  assert.match(review, /no purchase is required/);
  assert.match(review, /Select a Plus-locked trail or soundscape/);
  for (const page of [landing, review, support]) {
    assert.match(page, /US\$14\.99/);
    assert.match(page, /does not renew/);
  }
  for (const page of [review, support]) {
    assert.match(page, /Restore Purchases/);
    assert.match(page, /Manage existing subscription/);
  }
  assert.match(privacy, /processed by Apple through StoreKit/);
  assert.match(privacy, /one-time/);
  for (const page of [landing, review, support, privacy]) {
    assert.doesNotMatch(page, /Further hikes require|14-day|4\.99 per month|34\.99/);
  }
});

test("Lady pages describe reusable free routines, one-time Plus, and legacy billing", async () => {
  const responses = await Promise.all(
    ["", "/review", "/support", "/privacy"].map(suffix => render("/apps/lady" + suffix)),
  );
  for (const response of responses) assert.equal(response.status, 200);
  const [landing, review, support, privacy] = await Promise.all(responses.map(response => response.text()));

  assert.match(landing, /Create and reuse three complete routines for free/);
  assert.match(landing, /use them as often as you like/);
  assert.match(review, /played repeatedly for free/);
  assert.match(review, /a fourth routine to review the Plus offer/);
  for (const page of [landing, review, support]) {
    assert.match(page, /U\.S\. App Store/);
    assert.match(page, /US\$9\.99/);
    assert.match(page, /unlocks unlimited routines/);
    assert.match(page, /Restore Purchases/);
    assert.match(page, /keep permanent access/);
  }
  for (const page of [review, support]) {
    assert.match(page, /may still renew until canceled or discontinued/);
    assert.match(page, /Manage existing subscription/);
  }
  assert.match(support, /your name → Subscriptions/);
  assert.match(support, /href="https:\/\/support\.apple\.com\/en-us\/118428"/);
  assert.match(privacy, /processed by Apple through StoreKit/);
  assert.match(privacy, /href="\/apps\/lady\/support\/#billing"/);
  for (const page of [landing, review, support, privacy]) {
    assert.doesNotMatch(page, /one complete routine|14-day|4\.99|34\.99/);
  }
});

test("the former Persian Swipe marketing URL redirects to its product page", async () => {
  const response = await render("/apps/persian-swipe/review");
  assert.equal(response.status, 308);
  assert.equal(new URL(response.headers.get("location"), "http://localhost").pathname, "/apps/persian-swipe/");
});

test("Mac direct releases keep each app's prices, checkout and license links separate", async () => {
  const catalog = await (await render("/apps/catalog.json")).json();
  const directory = await (await render("/apps")).text();
  const terms = await (await render("/apps/terms")).text();
  assert.match(terms, /id="direct-mac"/);
  assert.match(terms, /no free trial/);
  for (const [slug, monthly, once, regular, discount] of [
    ["ava", "8.33", "174.99", "249.99", "30"],
    ["scrub", "4.99", "99", "120", "17.5"],
  ]) {
    const app = catalog.apps.find(a => a.slug === slug);
    assert.equal(app.applicationType, "SoftwareApplication");
    assert.ok(directory.includes('href="' + app.url + '#pricing"'));
    const page = await (await render("/apps/" + slug)).text();
    const support = await (await render("/apps/" + slug + "/support")).text();
    const privacy = await (await render("/apps/" + slug + "/privacy")).text();
    const section = page.match(/<section id="pricing"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(section?.includes(">$" + monthly + "</span>"));
    assert.ok(section.includes(">$" + once + "</span>"));
    assert.match(section, /outside the Mac App Store/);
    assert.match(section, /Keep macOS security protections enabled/);
    assert.match(section, /periodic checks/);
    assert.match(section, /no free trial/);
    assert.match(section, /Stripe/);
    assert.match(support, /private license key/);
    assert.match(privacy, /Stripe/);
    assert.ok(section.includes("$" + regular + "</s>"));
    assert.ok(section.replaceAll("<!-- -->", "").includes(discount + "% off"));
    if (app.archive?.signing === "local") {
      const link = section.indexOf('href="' + app.downloadUrl + '"');
      assert.ok(link > 0);
      assert.match(section.slice(0, link), /locally signed \(ad hoc\) and not notarized\. macOS may block it\. Gatekeeper rejected this build in our checks\./);
      assert.match(support, /Gatekeeper rejected this build in our checks\./);
    }
    if (app.archive?.signing === "notarized") {
      const link = section.indexOf('href="' + app.downloadUrl + '"');
      assert.ok(link > 0);
      for (const text of [section.slice(0, link), support, app.archive.note]) {
        assert.match(text, /signed with Developer ID and notarized by Apple/);
        assert.doesNotMatch(text, /Gatekeeper rejected|not notarized|locally signed/);
      }
    }
    if (app.availability !== "available") {
      assert.match(section, /Planned pricing/);
      assert.equal(app.offers, undefined);
      assert.doesNotMatch(page + support + JSON.stringify(app), /https:\/\/mac\.neuralint\.io\/(buy|account)\//);
    }
    if (app.availability === "preview") {
      assert.equal(app.distribution, "direct");
      assert.equal(app.downloadUrl, "https://mac.neuralint.io/download/" + slug);
      assert.equal(app.purchasesAvailable, false);
      assert.equal(app.activationAvailable, false);
      const cta = section.indexOf('href="' + app.downloadUrl + '"');
      assert.ok(cta > 0);
      const notice = section.slice(0, cta);
      assert.match(notice, /Activation and purchases are not open yet/);
      assert.ok(notice.includes(app.archive.note));
      assert.ok(notice.includes(app.preview.access));
      if (slug === "ava") {
        assert.match(notice, /open, edit and export existing Avā projects/);
        assert.match(notice, /Paid processing features are unavailable/);
      } else {
        assert.match(notice, /estimate archive savings for free/);
        assert.match(notice, /Cleanup and replacing files with archives require a license/);
        assert.match(notice, /Restore stays available/);
      }
      assert.match(notice, /at your own risk/);
      assert.match(notice, /Keep macOS security protections enabled/);
      assert.ok(section.slice(cta).includes("Download " + (slug === "ava" ? "Avā" : "Scrub") + " for Mac"));
      assert.doesNotMatch(support, /Direct downloads and purchases from NeuralInt are coming soon/);
    } else if (app.distribution === "direct") {
      const base = "https://mac.neuralint.io";
      assert.equal(app.availability, "available");
      assert.equal(app.downloadUrl, base + "/download/" + slug);
      const cta = section.indexOf('href="' + app.downloadUrl + '"');
      assert.ok(cta > 0);
      const notice = section.slice(0, cta);
      if (app.archive.signing === "notarized") {
        assert.match(notice, /Unzip the download/);
        assert.match(notice, /to Applications and open it before you pay/);
        if (slug === "scrub") assert.match(notice, /brush in your menu bar/);
      } else {
        assert.ok(notice.includes("Try opening " + (slug === "ava" ? "Avā" : "Scrub") + " before checkout"));
        assert.match(notice, /If macOS blocks it, do not pay/);
      }
      assert.match(notice, /at your own risk/);
      assert.match(notice, /Keep macOS security protections enabled/);
      assert.match(notice, slug === "ava" ? /New speech processing requires a license/ : /Cleanup and replacing files with archives require a license/);
      assert.match(support, /Make sure the app opens on your Mac before checkout/);
      assert.deepEqual(app.offers, [
        { term: "monthly", priceUSD: Number(monthly), url: base + "/buy/" + slug + "/monthly" },
        { term: "once", priceUSD: Number(once), url: base + "/buy/" + slug + "/once" },
      ]);
      for (const href of [...app.offers.map(o => o.url), base + "/account/" + slug]) {
        assert.ok(section.indexOf('href="' + href + '"') > cta);
      }
      assert.ok(support.includes('href="' + base + '/account/' + slug + '"'));
      assert.doesNotMatch(section, /coming soon|not open yet|Planned pricing/);
    } else {
      assert.equal(app.availability, "testing");
      assert.equal(app.downloadUrl, null);
      assert.equal(app.offers, undefined);
      assert.match(section, /Direct download coming soon/);
      assert.doesNotMatch(page + support + JSON.stringify(app), /https:\/\/mac\.neuralint\.io/);
    }
  }
});

test("Scrub separates free inspection and restore from paid cleanup, without Avā assets", async () => {
  const catalog = await (await render("/apps/catalog.json")).json();
  const scrub = catalog.apps.find(a => a.slug === "scrub");
  const product = await (await render("/apps/scrub")).text();
  const support = await (await render("/apps/scrub/support")).text();
  assert.match(product, /macOS 14 or later on Apple silicon or Intel/);
  assert.match(support, /Choose Cache Folders…/);
  assert.match(support, /Allow Folder Access…/);
  assert.match(support, /Settings → License/);
  assert.match(support, /restore eligible\s+items from Recovery without a license/);
  assert.match(support, /Hourly background cleanup is off by default/);
  assert.doesNotMatch(product + support, /Model SHA-256|Persian model|download\/ava|buy\/ava|account\/ava/);
  assert.equal(scrub.downloadUrl, "https://mac.neuralint.io/download/scrub");
  assert.ok(product.includes('href="' + scrub.downloadUrl + '"'));
  assert.equal(scrub.archive.size, (scrub.archive.bytes / 1e6).toFixed(2) + " MB");
  assert.ok(product.includes(scrub.archive.size + " " + scrub.archive.format));
  assert.match(scrub.archive.sha256, /^[0-9a-f]{64}$/);
  assert.ok(product.includes(scrub.archive.sha256));
  assert.equal(scrub.archive.model, undefined);
  assert.ok(product.indexOf(scrub.archive.note) < product.indexOf('href="' + scrub.downloadUrl + '"'));
});

test("Avā discloses signing, both file checksums and separate GitHub model setup in preview and paid releases", async () => {
  const catalog = await (await render("/apps/catalog.json")).json();
  const app = catalog.apps.find(a => a.slug === "ava");
  assert.equal(app.distribution, "direct");
  assert.equal(app.downloadUrl, "https://mac.neuralint.io/download/ava");
  const { archive } = app;
  assert.match(archive.sha256, /^[0-9a-f]{64}$/);
  assert.equal(archive.size, (archive.bytes / 1e9).toFixed(2) + " GB");
  assert.equal(archive.format, "ZIP");
  assert.equal(archive.model.size, "1.63 GB");
  assert.equal(archive.model.host, "GitHub");
  assert.equal(archive.model.sha256, "597650e8690ecded26dfb4a0c82038129e5c66ae8fcb83822e67742acbb77faa");
  const product = await (await render("/apps/ava")).text();
  const section = product.match(/<section id="pricing"[^>]*>[\s\S]*?<\/section>/)[0];
  const button = section.indexOf('href="' + app.downloadUrl + '"');
  assert.ok(button > 0);
  const warning = section.slice(0, button);
  assert.ok(warning.includes(archive.note));
  if (archive.signing === "local") assert.match(warning, /locally signed \(ad hoc\) and not notarized/);
  if (archive.signing !== "notarized") assert.match(warning, /macOS may block it/);
  assert.match(warning, /at your own risk/);
  assert.match(warning, /Keep macOS security protections enabled/);
  assert.match(warning, /href="\/apps\/ava\/support\/#setup"/);
  assert.match(section.slice(button), /Download Avā for Mac/);
  assert.ok(section.includes(archive.size + " " + archive.format));
  for (const text of [archive.size, archive.sha256, archive.model.sha256]) assert.ok(section.includes(text));
  const support = await (await render("/apps/ava/support")).text();
  const privacy = await (await render("/apps/ava/privacy")).text();
  for (const page of [warning, support, privacy]) {
    assert.match(page, /1\.63 GB/);
    assert.match(page, /GitHub/);
    assert.match(page, /Setup &amp; access/);
  }
  assert.ok(support.includes(archive.model.sha256));
  assert.doesNotMatch(product + support + privacy, /includes the Persian (speech|recognition) model/);
});

test("Avā keeps App Store restoration separate from direct Mac licenses", async () => {
  const product = await (await render("/apps/ava")).text();
  assert.match(product, /App Store release in preparation/);
  assert.match(product, /macOS 26/);
  assert.doesNotMatch(product, /\$9\.99|three-day trial/);
  assert.doesNotMatch(product, /Download Avā on the App Store/);

  const support = await render("/apps/ava/support");
  assert.equal(support.status, 200);
  const supportPage = await support.text();
  assert.match(supportPage, /Listen to Chrome/);
  assert.match(supportPage, /Restore Purchases/);
  assert.match(supportPage, /three-day free trial/);

  const privacy = await render("/apps/ava/privacy");
  assert.equal(privacy.status, 200);
  const privacyPage = await privacy.text();
  assert.match(privacyPage, /system audio recording access/);
  assert.match(privacyPage, /Send audio and dub/);
  assert.match(privacyPage, /OpenAI API data controls/);
  assert.match(privacyPage, /mailto:mehrdadz@neuralint.io/);
});

test("Persian Scan has a local sample, working product pages and an honest release state", async () => {
  const [home, directory, product, support, privacy, catalog] = await Promise.all(
    ["/", "/apps", "/apps/persian-scan", "/apps/persian-scan/support", "/apps/persian-scan/privacy", "/apps/catalog.json"]
      .map(async path => {
        const response = await render(path);
        assert.equal(response.status, 200, path);
        return response.text();
      }),
  );
  const entry = JSON.parse(catalog).apps.find(app => app.slug === "persian-scan");
  assert.ok(entry);
  assert.equal(entry.url, "https://neuralint.io/apps/persian-scan/");
  for (const html of [home, directory]) {
    assert.ok(html.includes("/apps/persian-scan/app-icon.jpg"));
    assert.ok(html.includes('href="/apps/persian-scan/"'));
  }
  for (const html of [product, support]) {
    assert.ok(html.includes('href="/apps/persian-scan/reading-circle.pdf"'));
    assert.match(html, /US\$2\.99/);
    assert.ok(html.includes('href="/apps/persian-scan/privacy/"'));
    if (entry.availability === "available") {
      assert.ok(html.includes('href="https://apps.apple.com/app/id6855272361"'));
    } else {
      assert.equal(entry.downloadUrl, null);
      assert.equal(entry.priceUSD, null);
      assert.match(html, /App Store release in preparation/);
      assert.doesNotMatch(html, /apps\.apple\.com\/.*id6855272361/);
    }
  }
  assert.match(product, /Offline OCR · iPhone/);
  const shareUrl = "https://neuralint.io/apps/persian-scan/share.jpg";
  assert.ok(product.includes('property="og:image" content="' + shareUrl + '"'));
  assert.ok(product.includes('property="og:image:width" content="1200"'));
  assert.ok(product.includes('property="og:image:height" content="630"'));
  assert.ok(product.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(product.includes('name="twitter:image" content="' + shareUrl + '"'));
  assert.equal(entry.image, "https://neuralint.io/apps/persian-scan/app-icon.jpg");
  const art = await readFile("public/apps/persian-scan/share.jpg");
  assert.deepEqual([...art.subarray(0, 3)], [0xff, 0xd8, 0xff]);
  assert.match(product, /lang="fa"/);
  assert.equal((product.match(/name="scan-view"/g) ?? []).length, 3);
  assert.match(product, /\/apps\/persian-scan\/ipad\.webp/);
  assert.match(support, /mailto:mehrdadz@neuralint\.io/);
  assert.match(privacy, /collects no data through Persian Scan/);
  assert.match(privacy, /excluded from backups/);
  assert.doesNotMatch(product, /persian-scan\/review/);
  const sample = await readFile("public/apps/persian-scan/reading-circle.pdf");
  assert.equal(sample.subarray(0, 5).toString(), "%PDF-");
  for (const name of ["select", "text", "farsi", "ipad"]) {
    const image = await readFile("public/apps/persian-scan/" + name + ".webp");
    assert.equal(image.subarray(8, 12).toString(), "WEBP");
  }
});
