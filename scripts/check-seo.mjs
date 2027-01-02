import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { assertIndexableMeta, canonicalUrl, excludedFromIndex, exportRoutes, metaTags } from "./site-routes.mjs";
import { rulemarkRoutes } from "./rulemark.mjs";
import { stylesheetHref } from "./site-assets.mjs";

const root = path.resolve(process.argv[2] ?? "static-site");
const origin = "https://neuralint.io";
const catalog = JSON.parse(await readFile(path.join(root, "apps/catalog.json"), "utf8"));
const sitemap = await readFile(path.join(root, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.ok(urls.length > 0, "Sitemap must list canonical pages");
assert.equal(new Set(urls).size, urls.length, "Sitemap URLs must be unique");
const routes = await exportRoutes();
const stylesheet = stylesheetHref(await readFile(path.join(root, "assets/site.css")));
const expectedUrls = rulemarkRoutes.map(route => canonicalUrl(route.source));
for (const route of routes) {
  const html = await readFile(path.join(root, route.output), "utf8");
  assert.ok(html.includes(`href="${stylesheet}"`), "Versioned stylesheet: " + route.source);
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    if (!/\bclass="[^"]*\bwordmark\b/.test(match[1])) continue;
    assert.match(match[1], /href="\/"/, "Corporate wordmark links home: " + route.source);
    assert.match(match[1], /aria-label="Neural Intelligence Labs home"/, "Corporate wordmark accessible name: " + route.source);
    assert.match(match[2], /<span(?:\s[^>]*)?>Neural Intelligence Labs<\/span>/, "Corporate wordmark name: " + route.source);
  }
  if (!excludedFromIndex(metaTags(html))) expectedUrls.push(canonicalUrl(route.source));
}
assert.deepEqual([...urls].sort(), expectedUrls.sort(), "Sitemap must include every indexable export and exclude non-indexable pages");
assert.equal(new Set(catalog.apps.map(app => app.slug)).size, catalog.apps.length, "App slugs must be unique");
const titles = new Set();
const descriptions = new Set();
const schemasByUrl = new Map();
const htmlByUrl = new Map();
function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)=["']([^"']*)["']/g)].map(match => [match[1], match[2]]));
}
function nodes(data) { return data["@graph"] ?? [data]; }
function decode(value) { return value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;|&apos;/g, "'"); }
for (const url of urls) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, origin, "Canonical host: " + url);
  assert.ok(parsed.pathname.endsWith("/"), "Trailing slash: " + url);
  assert.notEqual(parsed.pathname, "/research/", "Do not submit the redirect");
  const html = await readFile(path.join(root, parsed.pathname, "index.html"), "utf8");
  htmlByUrl.set(url, html);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), "Unique title: " + url);
  titles.add(title);
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(match => attrs(match[0]));
  assert.deepEqual(links.filter(tag => tag.rel === "canonical").map(tag => tag.href), [url], "One final canonical: " + url);
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map(match => attrs(match[0]));
  const descriptionTags = metas.filter(tag => tag.name === "description");
  assert.equal(descriptionTags.length, 1, "One description: " + url);
  const description = descriptionTags[0].content;
  assert.ok(description && !descriptions.has(description), "Unique description: " + url);
  descriptions.add(description);
  assertIndexableMeta(metas, url);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, "One main heading: " + url);
  for (const [key, expected] of Object.entries({
    "og:title": title, "og:description": description, "og:url": url,
    "twitter:title": title, "twitter:description": description,
  })) {
    const tags = metas.filter(tag => tag.name === key || tag.property === key);
    assert.equal(tags.length, 1, "One " + key + ": " + url);
    assert.equal(decode(tags[0].content), decode(expected), "Page-specific " + key + ": " + url);
  }
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match => nodes(JSON.parse(match[1])));
  assert.ok(schemas.length, "Static structured data: " + url);
  schemasByUrl.set(url, schemas);
  const organizations = schemas.filter(data => data["@type"] === "Organization");
  assert.equal(organizations.length, 1, "One publisher entity: " + url);
  assert.equal(organizations[0]["@id"], origin + "/#organization");
  assert.ok(organizations[0].description && organizations[0].contactPoint?.email, "Factual publisher identity and contact");
  for (const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"?#]*)[^"#]*(?:#[^"]*)?"/g)) {
    const pathname = match[1];
    await access(path.join(root, pathname, path.extname(pathname) ? "" : "index.html")).catch(() => assert.fail("Missing link or asset " + pathname + " in " + url));
  }
}
// Walk ordinary links from the homepage to catch orphaned indexable pages.
const reached = new Set([origin + "/"]);
const pending = [origin + "/"];
while (pending.length) {
  const current = pending.shift();
  const html = htmlByUrl.get(current);
  if (!html) continue;
  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attrs(match[0]).href;
    if (!href) continue;
    let destination;
    try { destination = new URL(decode(href), current); } catch { continue; }
    if (destination.origin !== origin) continue;
    const normalized = origin + (destination.pathname.endsWith("/") ? destination.pathname : destination.pathname + "/");
    if (htmlByUrl.has(normalized) && !reached.has(normalized)) {
      reached.add(normalized);
      pending.push(normalized);
    }
  }
}
for (const url of urls) assert.ok(reached.has(url), "Indexable page must be reachable from homepage: " + url);

const directoryHtml = htmlByUrl.get(origin + "/apps/");
assert.ok(directoryHtml.includes('href="/compliance/"'), "NeuralInt Compliance reachable from the product directory");
for (const route of rulemarkRoutes) {
  const html = htmlByUrl.get(canonicalUrl(route.source));
  assert.ok(html.includes('id="plans"') && html.includes('href="https://compliance.neuralint.io/account">Sign in for invoices and billing</a>'), "Plan details available from all free checks");
  assert.ok(html.includes("Where can I download an invoice or change my card?") && html.includes("invoice history"), "Invoice instructions available from all free checks");
  assert.ok(html.includes('id="refunds"') && html.includes('href="#refunds"') && html.includes('mailto:mehrdadz@neuralint.io?subject=NeuralInt%20Compliance%20refund'));
  assert.ok(html.includes("within 7 days of your first payment") && html.includes("Renewals are excluded") &&
    html.includes("USD 49 monthly or USD 490 annually") && html.includes("Manage billing or cancel"));
  const previous = route.output.replace(/^compliance/, "rulemark");
  const alias = await readFile(path.join(root, previous), "utf8");
  assert.ok(alias.includes('href="' + canonicalUrl(route.source) + '"') && alias.includes('name="robots" content="noindex"'));
  assert.ok(!sitemap.includes("<loc>" + origin + "/" + previous.replace(/index\.html$/, "") + "</loc>"));
  assert.ok(html.includes('href="/compliance/assets/public.css"'), "Business tools have their isolated stylesheet");
}
const homepage = htmlByUrl.get(origin + "/");
const product = catalog.apps.find(app => app.slug === "compliance");
assert.equal(product.url, origin + "/compliance/");
assert.equal(product.availability, "free-tools");
assert.equal(product.freeChecks.length, rulemarkRoutes.length - 1);
assert.ok(homepage.includes('href="/compliance/">NeuralInt Compliance</a>'));
for (const name of ["Primary navigation", "Mobile navigation"]) {
  const group = homepage.match(new RegExp('<nav[^>]*aria-label="' + name + '"[^>]*>([\\s\\S]*?)</nav>'))?.[1];
  assert.match(group, /href="\/compliance\/">Compliance<\/a>/);
}
const published = schemasByUrl.get(product.url);
const freeChecks = published.find(item => item["@type"] === "ItemList");
assert.deepEqual(freeChecks.itemListElement.map(item => item.url), product.freeChecks.map(item => item.url));
assert.deepEqual(product.freeChecks.map(tool => tool.url), rulemarkRoutes.slice(1).map(route => canonicalUrl(route.source)));
for (const item of [product, ...product.freeChecks]) {
  const page = htmlByUrl.get(item.url);
  const graph = schemasByUrl.get(item.url);
  const app = graph.find(node => node["@type"] === (item === product ? "SoftwareApplication" : "WebApplication"));
  const doc = graph.find(node => node["@type"] === "WebPage");
  assert.equal(doc.mainEntity["@id"], app["@id"]);
  assert.equal(doc.url, item.url);
  assert.equal(app.name, item.name);
  assert.equal(app.url, item.url);
  assert.equal(app.description, item.description);
  assert.equal(app.publisher["@id"], origin + "/#organization");
  assert.equal(app.review, undefined);
  assert.equal(app.aggregateRating, undefined);
  assert.ok(!page.includes("workers.dev"));
  assert.ok(page.includes('href="' + origin + '/apps/catalog.json"'));
  if (item === product) continue;
  assert.equal(app.isAccessibleForFree, true);
  assert.equal(app.offers.price, 0);
  assert.equal(app.isPartOf["@id"], product.url + "#software");
  assert.ok(new URL(doc.citation.url).hostname.endsWith(".gov") && page.includes('href="' + doc.citation.url + '"'));
  if (new URL(doc.citation.url).hostname === "www.ecfr.gov") {
    assert.ok(doc.relatedLink && new URL(doc.relatedLink).hostname !== "www.ecfr.gov", "Offer a second agency source for eCFR checks");
  }
  if (doc.relatedLink) assert.ok(page.includes('href="' + doc.relatedLink.replaceAll("&", "&amp;") + '"'));
  const trail = graph.find(node => node["@type"] === "BreadcrumbList");
  assert.equal(trail.itemListElement.at(-1).item, item.url);
  const guide = page.split('class="check-guide"')[1]?.split('</section>')[0];
  assert.ok(guide?.includes('class="worked-example"') && guide.includes("What to verify"));
  assert.equal((guide.match(/href="\/compliance\/[a-z-]+\/"/g) ?? []).length, 2);
}
assert.ok(urls.every(url => !url.includes("compliance.neuralint.io")));
// Portraits must render as descriptive static images, available without an image server.
for (const url of [origin + "/", origin + "/people/mehrdad/"]) {
  const images = [...htmlByUrl.get(url).matchAll(/<img\b[^>]*>/gi)].map(match => attrs(match[0]));
  const portrait = images.find(image => image.class?.split(/\s+/).includes("profile-portrait"));
  assert.ok(portrait, "Portrait present in static HTML: " + url);
  assert.equal(portrait.src, "/mehrdad-zaker-portrait-840.webp", "Static portrait source: " + url);
  assert.equal(portrait.alt, "Mehrdad Zaker", "Descriptive portrait alternative: " + url);
}
// These body links must remain ordinary crawlable anchors in the static export.
assert.match(htmlByUrl.get(origin + "/about/"), /<a\b[^>]*href="\/#portfolio"[^>]*>maker portfolio<\/a>/);
assert.match(htmlByUrl.get(origin + "/contact/"), /<a\b[^>]*href="\/"[^>]*>research portfolio<\/a>/);
const languagePages = { en: origin + "/persian-keyboards/", fa: origin + "/fa/", "x-default": origin + "/persian-keyboards/" };
for (const url of new Set(Object.values(languagePages))) {
  const html = htmlByUrl.get(url);
  assert.ok(html, "Keyboard guide in sitemap: " + url);
  const languageLinks = [...html.matchAll(/<link\b[^>]*>/g)].map(match => attrs(match[0])).filter(tag => tag.rel === "alternate" && (tag.hreflang || tag.hrefLang));
  assert.deepEqual(Object.fromEntries(languageLinks.map(tag => [tag.hreflang ?? tag.hrefLang, tag.href])), languagePages, "Reciprocal language alternatives: " + url);
  for (const id of ["6811263515", "6832685437"]) assert.ok(html.includes("id" + id), "Direct App Store purchase link: " + url);
  assert.match(html, /id="compare"/);
  assert.match(html, /id="setup"/);
}
assert.match(htmlByUrl.get(languagePages.fa), /<html\b[^>]*lang="fa"[^>]*dir="rtl"/);
for (const slug of ["persian-half-space", "persian-handwriting-ipad"]) {
  const alternatives = {
    en: origin + "/guides/" + slug + "/",
    fa: origin + "/fa/guides/" + slug + "/",
    "x-default": origin + "/guides/" + slug + "/",
  };
  for (const [language, url] of Object.entries(alternatives).filter(([language]) => language !== "x-default")) {
    const html = htmlByUrl.get(url);
    assert.ok(html, "Writing guide exported and indexed in sitemap: " + url);
    const languageLinks = [...html.matchAll(/<link\b[^>]*>/g)].map(match => attrs(match[0])).filter(tag => tag.rel === "alternate" && (tag.hreflang || tag.hrefLang));
    assert.deepEqual(Object.fromEntries(languageLinks.map(tag => [tag.hreflang ?? tag.hrefLang, tag.href])), alternatives, "Guide language alternatives: " + url);
    assert.match(html, new RegExp('<html\\b[^>]*lang="' + language + '"'), "Document language: " + url);
    if (language === "fa") assert.match(html, /<html\b[^>]*dir="rtl"/, "RTL document: " + url);
    const storeLinks = [...html.matchAll(/href="(https:\/\/apps\.apple\.com\/[^"]+)"/g)].map(match => new URL(decode(match[1])));
    assert.ok(storeLinks.length, "Guide has a download destination: " + url);
    assert.ok(storeLinks.every(link => !link.searchParams.has("ppid")), "Guide preserves the default product-page test destination: " + url);
    if (slug === "persian-half-space") {
      assert.match(html, /data-half-space-value[^>]*value="\u200c"|value="\u200c"[^>]*data-half-space-value/, "Copy field has exactly a ZWNJ: " + url);
      assert.match(html, /data-guide-runtime/, "Copy works in static export: " + url);
      assert.match(html, /data-copy-status[^>]*aria-live="polite"|aria-live="polite"[^>]*data-copy-status/, "Accessible copy feedback: " + url);
    }
  }
}
assert.ok(homepage.indexOf('class="persian-apps-banner"') < homepage.indexOf('class="hero"'), "Persian apps visible before research hero");
assert.ok(homepage.includes('href="/fa/"'), "Persian guide reachable from homepage");
const directory = schemasByUrl.get(origin + "/apps/").find(data => data["@type"] === "CollectionPage");
assert.equal(directory.mainEntity.itemListElement.length, catalog.apps.length);
for (const app of catalog.apps) {
  assert.ok(urls.includes(app.url), "Product page in sitemap: " + app.name);
  assert.ok(directoryHtml.includes('href="' + app.url + '"'), "Product reachable from directory: " + app.name);
  const data = schemasByUrl.get(app.url).filter(node => node["@type"] === app.applicationType);
  assert.equal(data.length, 1, "One app entity: " + app.name);
  const entity = data[0];
  assert.equal(entity.url, app.url);
  assert.equal(entity.name, app.name);
  assert.equal(entity.operatingSystem, app.operatingSystem);
  assert.equal(entity.image, app.image);
  if (app.slug === "persian-scan") {
    const tags = metaTags(htmlByUrl.get(app.url));
    const media = (name) => tags.filter(t => (t.property ?? t.name) === name).map(t => t.content);
    for (const field of ["og:image", "twitter:image"]) assert.deepEqual(media(field), [app.url + "share.jpg"]);
    assert.deepEqual(media("og:image:width"), ["1200"]);
    assert.deepEqual(media("og:image:height"), ["630"]);
    assert.deepEqual(media("twitter:card"), ["summary_large_image"]);
    assert.match(media("og:image:alt")[0], /Persian Scan/);
    assert.deepEqual(media("twitter:image:alt"), media("og:image:alt"));
    await access(path.join(root, "apps/persian-scan/share.jpg"));
  }
  assert.equal(entity.publisher["@id"], origin + "/#organization");
  // Do not invent reviews or ratings to qualify for a Google rich result.
  assert.equal(entity.aggregateRating, undefined);
  assert.equal(entity.review, undefined);
  if (app.distribution === "direct") {
    const html = htmlByUrl.get(app.url);
    const button = html.indexOf('href="' + app.downloadUrl + '"');
    assert.ok(button > 0, "Direct installer has a visible link");
    const beforeDownload = html.slice(0, button);
    assert.ok(beforeDownload.includes(app.archive.note), "Show code signing details before downloading");
    assert.ok(html.includes(app.archive.sha256));
    assert.ok(html.includes(app.archive.size));
    if (app.slug === "ava") {
      assert.ok(beforeDownload.includes(app.archive.model.host));
      assert.ok(beforeDownload.includes(app.archive.model.size));
      assert.ok(html.includes(app.archive.model.sha256));
      assert.ok(html.includes('href="/apps/ava/support/#setup"'));
    } else {
      assert.equal(app.archive.model, undefined);
      assert.doesNotMatch(html, /Model SHA-256/);
    }
  }
  if (app.availability === "preview") {
    const html = htmlByUrl.get(app.url);
    assert.equal(app.distribution, "direct");
    assert.equal(app.downloadUrl, "https://mac.neuralint.io/download/" + app.slug);
    assert.ok(html.includes('href="' + app.downloadUrl + '"'));
    assert.equal(app.purchasesAvailable, false);
    assert.equal(app.activationAvailable, false);
    assert.equal(app.priceUSD, null);
    assert.equal(app.offers, undefined);
    assert.equal(entity.installUrl, undefined);
    assert.equal(entity.offers, undefined);
    assert.deepEqual(entity.featureList, [app.preview.access]);
    assert.doesNotMatch(html, /https:\/\/mac\.neuralint\.io\/(buy|account)\//);
  } else if (app.distribution === "direct") {
    const base = "https://mac.neuralint.io";
    const html = htmlByUrl.get(app.url);
    assert.equal(app.availability, "available");
    assert.equal(app.downloadUrl, base + "/download/" + app.slug);
    assert.equal(entity.installUrl, app.downloadUrl);
    assert.ok(html.includes('href="' + app.downloadUrl + '"'));
    assert.ok(html.includes('href="' + base + "/account/" + app.slug + '"'));
    assert.deepEqual(app.offers.map(o => o.term), ["monthly", "once"]);
    assert.equal(entity.offers.length, 2);
    for (const [index, plan] of app.offers.entries()) {
      const offer = entity.offers[index];
      assert.equal(offer.price, plan.priceUSD);
      assert.equal(offer.priceCurrency, "USD");
      assert.equal(offer.url, base + "/buy/" + app.slug + "/" + plan.term);
      assert.equal(offer.url, plan.url);
      assert.ok(html.includes('href="' + plan.url + '"'));
      assert.equal(offer.priceSpecification?.billingDuration, plan.term === "monthly" ? "P1M" : undefined);
    }
  } else if (app.availability === "available") {
    assert.equal(entity.installUrl, app.downloadUrl);
    assert.equal(entity.offers.price, app.priceUSD);
    assert.equal(entity.offers.priceCurrency, "USD");
    const storeId = app.downloadUrl.match(/id(\d+)/)[1];
    const storeLinks = [...htmlByUrl.get(app.url).matchAll(/href="([^"]+)"/g)].map(match => decode(match[1]));
    assert.ok(storeLinks.some(href => href.startsWith("https://apps.apple.com/") && new URL(href).pathname.endsWith("id" + storeId)), "Visible install path: " + app.name);
  } else {
    assert.ok(!htmlByUrl.get(app.url).includes("https://mac.neuralint.io/"));
    assert.equal(entity.installUrl, undefined, "Unreleased app has no install offer");
    assert.equal(entity.offers, undefined, "Unreleased app has no purchase offer");
    assert.equal(app.downloadUrl, null);
    assert.equal(app.priceUSD, null);
  }
}
for (const slug of ["trailhead", "lady", "persian-ink"]) {
  const html = await readFile(path.join(root, "apps", slug, "review/index.html"), "utf8");
  assert.match(html, /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/);
  assert.ok(!urls.includes(origin + "/apps/" + slug + "/review/"));
}
for (const [pathname, target] of [["research", "/"], ["apps/persian-swipe/review", "/apps/persian-swipe/"]]) {
  const html = await readFile(path.join(root, pathname, "index.html"), "utf8");
  assert.ok(html.includes('rel="canonical" href="' + origin + target + '"'));
  assert.ok(html.includes('http-equiv="refresh" content="0;url=' + target + '"'));
  assert.match(html, /location\.search \+ location\.hash/);
}
const robots = await readFile(path.join(root, "robots.txt"), "utf8");
assert.match(robots, /Sitemap: https:\/\/neuralint.io\/sitemap.xml/);
assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m);
for (const bot of ["OAI-SearchBot", "Claude-SearchBot"]) assert.ok(robots.includes("User-agent: " + bot + "\nAllow: /"));
const llms = await readFile(path.join(root, "llms.txt"), "utf8");
for (const app of catalog.apps) assert.ok(llms.includes("](" + app.url + ")"), "Discovery overview: " + app.name);
for (const check of product.freeChecks) assert.ok(llms.includes("](" + check.url + ")"), check.name);
assert.doesNotMatch(llms, /compliance\.neuralint\.io|workers\.dev/);
assert.ok(llms.includes(origin + "/apps/catalog.json"));
const notFound = await readFile(path.join(root, "404.html"), "utf8");
assert.match(notFound, /name="robots" content="noindex"/);
assert.match(notFound, /<h1>Page not found<\/h1>/);
console.log("SEO checks passed: " + urls.length + " canonical pages; catalog apps; app, publisher and breadcrumb data; truthful offers; metadata; links; discovery files; reviewer exclusions and legacy redirects.");
await import("./check-links.mjs");
