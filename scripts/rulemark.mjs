// Standalone browser checks are exported from NeuralInt Compliance's public-only build.
// Pages holds only the public client. All contact records stay in the mail Worker.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, copyFile, lstat, readdir } from "node:fs/promises";
import path from "node:path";
import { optimizeCompliance } from "./compliance-search.mjs";

const accounts = "https://compliance.neuralint.io";
const topics = ["electrical", "construction", "insurance", "retail", "health", "restaurants",
  "manufacturing", "real-estate", "transport", "professional", "benefits"];
export const rulemarkRoutes = ["", ...topics.map(topic => "/" + topic)].map(suffix => ({
  source: "/compliance" + suffix, output: "compliance" + suffix + "/index.html",
}));
const assets = ["main-street.png", "mark.svg", "public.css", "share.png", "tools.js"];

// These terms belong to the hosted storefront. Keep them outside the plan
// selector so they remain readable without JavaScript or an account.
function billingTerms(page, tool) {
  const end = "</section></main>";
  assert.equal(page.split(end).length, 2);
  assert.equal(page.includes('id="refunds"'), false);
  const terms = `<section id="billing" class="boundaries" aria-labelledby="billing-heading"${tool ? ' style="width:100%"' : ""}>
 <h2 id="billing-heading">Billing and refunds</h2>
 <details open id="refunds"><summary>7-day refund on your first payment</summary>
 <p>For a full refund, email <a style="overflow-wrap:anywhere" href="mailto:mehrdadz@neuralint.io?subject=NeuralInt%20Compliance%20refund">mehrdadz@neuralint.io</a> within 7 days of your first payment. This applies to both monthly and annual plans. Renewals are excluded from this guarantee.</p>
 <p>Include your Stripe receipt number. Keep card details and account keys private. A full refund ends paid access and stops future renewals. Save a backup first.</p></details>
 <details><summary>When will I be charged and get access?</summary>
 <p>Choose USD 49 monthly or USD 490 annually, charged in full at checkout. Once Stripe confirms payment, open your <a href="${accounts}/account">account</a> to use the web app or download a desktop installer. Each subscription covers one business on one active browser or desktop.</p></details>
 ${tool ? `<details><summary>Where can I download an invoice or change my card?</summary>
 <p>Sign in to <a href="${accounts}/account" referrerpolicy="no-referrer">your account</a> and choose <strong>Manage billing or cancel</strong>. In Stripe, open a payment in your invoice history to download its invoice. You can also update the card for your next renewal.</p></details>` : ""}
 <details><summary>How do I stop my next payment?</summary>
 <p>Your plan renews automatically. Before the next renewal, open your <a href="${accounts}/account">account</a>, choose <strong>Manage billing or cancel</strong> and confirm cancellation in Stripe. You keep access through the paid term. To request a refund, follow the instructions above.</p></details>
</section>`;
  return page.replace(end, () => "</section>" + terms + "</main>")
    .replace('<a href="#top">Back to top', '<a href="#refunds">Refunds</a><a href="#top">Back to top');
}

async function exactDirectory(dir, expected) {
  assert.deepEqual((await readdir(dir)).sort(), [...expected].sort(), "Unexpected product file in " + dir);
  assert.ok((await lstat(dir)).isDirectory());
}

export async function exportRulemark(out) {
  const base = "public/compliance";
  await exactDirectory(base, ["index.html", "assets", ...topics]);
  await exactDirectory(base + "/assets", assets);
  const home = await readFile(path.join(out, "index.html"), "utf8");
  const publisher = [...home.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1])).find(item => item["@id"] === "https://neuralint.io/#organization");
  assert.equal(publisher?.["@type"], "Organization");
  const publisherTag = '<script type="application/ld+json">' + JSON.stringify(publisher).replaceAll("<", "\\u003c") + "</script>";
  await mkdir(path.join(out, "compliance/assets"), { recursive: true });
  for (const asset of assets) {
    const source = path.join(base, "assets", asset);
    assert.ok((await lstat(source)).isFile(), source);
    if (asset === "tools.js") {
      const js = await readFile(source, "utf8");
      assert.ok(js.includes(accounts));
      assert.doesNotMatch(js, /OPENAI_ADS_CONVERSIONS_API_KEY|bzr(?:cdn)?\.openai\.com|oaiq\(/);
      assert.doesNotMatch(js.replaceAll(accounts, ""), /\/api\/(?:interest|withdraw)|\.rulemarklink|GITHUB_TOKEN|app\.asar|workers\.dev|METADATA_SIGN|sk_(?:live|test)_/);
    }
    const destination = path.join(out, "compliance/assets", asset);
    if (asset === "public.css") {
      const supplement = await readFile(new URL("./compliance-search.css", import.meta.url), "utf8");
      await writeFile(destination, await readFile(source, "utf8") + supplement);
    } else await copyFile(source, destination);
  }
  for (const route of rulemarkRoutes) {
    const source = path.join("public", route.output);
    if (route.source !== "/compliance") await exactDirectory(path.dirname(source), ["index.html"]);
    assert.ok((await lstat(source)).isFile(), source);
    const page = await readFile(source, "utf8");
    assert.ok(page.includes('href="https://neuralint.io' + route.source + '/"'), route.source);
    const signup = route.source !== "/compliance" && route.source !== "/compliance/benefits"
      ? " " + accounts + "/acquisition/subscribe" : "";
    assert.ok(page.includes('src="/compliance/assets/tools.js"') &&
      page.includes("connect-src " + accounts + "/offer " + accounts + "/measurement" + signup + ";"), route.source);
    assert.ok(page.includes('id="ad-choice"') && page.includes('name="referrer" content="no-referrer"'), route.source);
    assert.ok(page.includes('href="' + accounts + '/account"') && page.includes('id="plans"'));
    assert.doesNotMatch(page.replaceAll(accounts, ""), /Request desktop access|private testing|pilot|beta|<iframe|<form\b|(?:href|src)="\/assets\/|stripe\.com|workers\.dev|noindex/);
    const to = path.join(out, route.output);
    await mkdir(path.dirname(to), { recursive: true });
    const published = optimizeCompliance(billingTerms(page, route.source !== "/compliance"), route);
    await writeFile(to, published.replace("</head>", publisherTag + "</head>"));
    // Keep old tool URLs and example links working. Never accept a destination
    // or arbitrary query data from a visitor.
    const destination = route.source + "/";
    const oldFile = path.join(out, route.output.replace(/^compliance/, "rulemark"));
    await mkdir(path.dirname(oldFile), { recursive: true });
    const redirect = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<link rel="canonical" href="https://neuralint.io${destination}"><title>NeuralInt Compliance</title>
<noscript><meta http-equiv="refresh" content="0;url=${destination}"></noscript>
<script>
const target = new URL("${destination}", location.origin);
const from = new URLSearchParams(location.search);
if (/^[a-f0-9]{32}$/.test(from.get("ref"))) target.searchParams.set("ref", from.get("ref"));
if (/^[AB]$/.test(from.get("v"))) target.searchParams.set("v", from.get("v"));
if (/^#(?:sample|how|coverage|limitations|free-checks|privacy|examples|plans|billing|refunds|review-(?:${topics.join("|")}))$/.test(location.hash)) target.hash = location.hash;
if (location.hash === "#desktop") target.hash = "#plans";
location.replace(target.href);
</script></head><body><a href="${destination}">Open NeuralInt Compliance</a></body></html>`;
    await writeFile(oldFile, redirect);
  }
}
