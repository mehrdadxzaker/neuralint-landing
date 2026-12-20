// Standalone browser checks are exported from Rulemark's public-only build.
// Keep private releases, generated rules, operator tools and signups out of Pages.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile, copyFile, lstat, readdir } from "node:fs/promises";
import path from "node:path";

const topics = ["electrical", "construction", "insurance", "retail", "health", "restaurants",
  "manufacturing", "real-estate", "transport", "professional", "benefits"];
export const rulemarkRoutes = ["", ...topics.map(topic => "/" + topic)].map(suffix => ({
  source: "/rulemark" + suffix, output: "rulemark" + suffix + "/index.html",
}));
const assets = ["main-street.png", "mark.svg", "public.css", "share.png", "tools.js"];

async function exactDirectory(dir, expected) {
  assert.deepEqual((await readdir(dir)).sort(), [...expected].sort(), "Unexpected Rulemark file in " + dir);
  assert.ok((await lstat(dir)).isDirectory());
}

export async function exportRulemark(out) {
  const base = "public/rulemark";
  await exactDirectory(base, ["index.html", "assets", ...topics]);
  await exactDirectory(base + "/assets", assets);
  const home = await readFile(path.join(out, "index.html"), "utf8");
  const publisher = [...home.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1])).find(item => item["@id"] === "https://neuralint.io/#organization");
  assert.equal(publisher?.["@type"], "Organization");
  const publisherTag = '<script type="application/ld+json">' + JSON.stringify(publisher).replaceAll("<", "\\u003c") + "</script>";
  await mkdir(path.join(out, "rulemark/assets"), { recursive: true });
  for (const asset of assets) {
    const source = path.join(base, "assets", asset);
    assert.ok((await lstat(source)).isFile(), source);
    if (asset === "tools.js") {
      assert.doesNotMatch(await readFile(source, "utf8"), /\/api\/(?:interest|withdraw)|\.rulemarklink|GITHUB_TOKEN|app\.asar|workers\.dev|METADATA_SIGN|sk_(?:live|test)_/);
    }
    await copyFile(source, path.join(out, "rulemark/assets", asset));
  }
  for (const route of rulemarkRoutes) {
    const source = path.join("public", route.output);
    if (route.source !== "/rulemark") await exactDirectory(path.dirname(source), ["index.html"]);
    assert.ok((await lstat(source)).isFile(), source);
    const page = await readFile(source, "utf8");
    assert.ok(page.includes('href="https://neuralint.io' + route.source + '/"'), route.source);
    assert.ok(page.includes('src="/rulemark/assets/tools.js"') && page.includes("connect-src 'none'"), route.source);
    assert.ok(page.includes('mailto:mehrdadz@neuralint.io?subject=Rulemark%20desktop%20access'));
    assert.doesNotMatch(page, /<iframe|<form\b|(?:href|src)="\/assets\/|stripe\.com|workers\.dev|noindex/);
    const to = path.join(out, route.output);
    await mkdir(path.dirname(to), { recursive: true });
    await writeFile(to, page.replace("</head>", publisherTag + "</head>"));
  }
}
