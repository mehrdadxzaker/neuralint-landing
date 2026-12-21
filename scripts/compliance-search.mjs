import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// The public application ships its own document and JS. Keep editorial copy
// outside the React roots so people and crawlers see the same worked examples.
const product = JSON.parse(await readFile(new URL("../app/content/compliance.json", import.meta.url), "utf8"));
const bySlug = new Map(product.topics.map(item => [item.slug, item]));
const home = product.url;
const origin = new URL(home).origin;
const publisher = { "@id": origin + "/#organization" };
const app = { "@id": home + "#software" };
const toolUrl = tool => home + tool.slug + "/";
const esc = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const json = value => JSON.stringify(value).replaceAll("<", "\\u003c");

// Fail the export if an upstream template moves a landmark. Replacing silently
// could publish broken links, duplicate schema, or a guide on the wrong check.
function replaceOne(html, pattern, replacement) {
  const matches = typeof pattern === "string" ? html.split(pattern).length - 1 : [...html.matchAll(new RegExp(pattern.source, "g"))].length;
  assert.equal(matches, 1, "Expected one " + pattern);
  return html.replace(pattern, () => replacement);
}

function graph(tool, source, title, description) {
  const url = tool ? toolUrl(tool) : home;
  const id = tool ? { "@id": url + "#tool" } : app;
  const page = {
    "@type": "WebPage", "@id": url + "#page", name: title, url, description,
    inLanguage: "en-US", publisher, mainEntity: id,
    isPartOf: { "@type": "WebSite", "@id": origin + "/#website", name: "Neural Intelligence Labs", url: origin + "/", publisher },
  };
  const software = {
    ...id, "@type": tool ? "WebApplication" : product.applicationType,
    name: tool?.name ?? product.name, url, description, publisher,
    applicationCategory: "BusinessApplication", inLanguage: "en-US",
    operatingSystem: tool ? "Web browser" : product.operatingSystem,
    image: product.image, mainEntityOfPage: { "@id": page["@id"] },
  };
  const nodes = [page, software];
  if (tool) {
    const crumbs = {
      "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
      itemListElement: [["Apps", origin + "/apps/"], [product.name, home], [tool.name, url]].map(([name, item], i) =>
        ({ "@type": "ListItem", position: i + 1, name, item })),
    };
    page.breadcrumb = { "@id": crumbs["@id"] };
    page.citation = { "@type": "WebPage", url: source.url, name: source.name };
    if (tool.extra) {
      const reference = new URL(tool.extra.url);
      assert.ok(reference.protocol === "https:" && reference.hostname.endsWith(".gov"));
      page.relatedLink = reference.href;
    }
    Object.assign(software, {
      isAccessibleForFree: true, isPartOf: app, browserRequirements: "JavaScript",
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url },
    });
    nodes.push(crumbs);
  } else {
    const collection = {
      "@type": "ItemList", "@id": home + "#free-checks", name: "Free business compliance checks",
      numberOfItems: product.topics.length,
      itemListElement: product.topics.map((entry, index) => ({
        "@type": "ListItem", position: index + 1, name: entry.name, url: toolUrl(entry),
      })),
    };
    page.mentions = { "@id": collection["@id"] };
    software.featureList = product.features;
    software.hasPart = product.topics.map(entry => ({ "@id": toolUrl(entry) + "#tool" }));
    nodes.push(collection);
  }
  return { "@context": "https://schema.org", "@graph": nodes };
}

function guide(tool, source) {
  const related = tool.related.map(slug => {
    const other = bySlug.get(slug);
    assert.ok(other && other !== tool);
    return '<a href="' + new URL(toolUrl(other)).pathname + '">' + esc(other.title) + '</a>';
  });
  const further = tool.extra ?? { label: source.name, url: source.url };
  return `<section class="check-guide" aria-labelledby="guide-question">
 <div><h2 id="guide-question">${esc(tool.question)}</h2>
 <p>${esc(tool.answer)}</p>
 <p class="worked-example"><strong>Example</strong> ${esc(tool.example)}</p></div>
 <div><h3>What to verify</h3><p>${esc(tool.limit)}</p>
 <a class="guide-source" href="${esc(further.url)}" rel="noopener noreferrer">${esc(further.label)} <span aria-hidden="true">↗</span></a></div>
 <nav aria-label="Related checks"><strong>Related checks</strong>${related.join("")}</nav>
</section>`;
}

function productPage(html) {
  for (const tool of product.topics) {
    assert.ok(html.includes('href="' + new URL(toolUrl(tool)).pathname + '"'), tool.slug);
  }
  html = replaceOne(html, /<div class="hero">\s*<h1>[^<]+<span>[^<]+<\/span><\/h1>\s*<p>[^<]+<\/p>/,
    `<div class="hero">
  <h1>Business compliance checks <span>for U.S. teams</span></h1>
  <p>NeuralInt Compliance helps you check deadlines, review policy wording and track regulatory changes.</p>`);
  html = replaceOne(html, '<h2>Free business checks</h2>', '<h2>Free business compliance checks</h2>');
  html = replaceOne(html, '<h2>How it works</h2>',
    `<h2>How it works</h2>
 <p class="workflow-example">Suppose your store can’t ship an order on time. Use the <a href="/compliance/retail/">shipping delay check</a> to compare dates, then review the FTC guidance it links to. In the <a href="#sample">sample action plan</a>, you can assign a follow-up, set a date and export the plan.</p>`);
  return replaceOne(html, '<h2>Coverage and privacy</h2>',
    `<h2>Coverage and privacy</h2>
 <details open><summary>Can I use NeuralInt Compliance for free?</summary>
 <p>Yes. All 11 <a href="#free-checks">calculators and checklists</a> and the sample action plan run in your browser without an account. To save reviews and follow changes for your own business, see the <a href="#plans">business plan</a>. The workspace runs in a browser or on macOS, Windows and Linux.</p></details>`);
}

export function optimizeCompliance(html, route) {
  const slug = route.source.slice("/compliance/".length);
  const tool = bySlug.get(slug);
  const url = tool ? toolUrl(tool) : home;
  assert.equal(url, origin + route.source + "/");
  const title = tool ? tool.title + " | " + product.name : product.title;
  const description = tool?.description ?? product.description;
  let source;
  if (tool) {
    assert.ok(html.includes('data-id="' + slug + '"><h1>' + esc(tool.name) + '</h1>'), slug);
    const ref = html.match(/<a href="(https:\/\/[^"]+)">([^<]+)<\/a><noscript>/);
    assert.ok(ref && new URL(ref[1]).hostname.endsWith(".gov"), "Missing official source for " + slug);
    source = { url: ref[1], name: ref[2].replaceAll("&amp;", "&") };
    const crumbs = '<nav class="check-trail" aria-label="Breadcrumb"><a href="/apps/">Apps</a><span aria-hidden="true">/</span>' +
      '<a href="/compliance/">NeuralInt Compliance</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(tool.name) + '</span></nav>';
    html = replaceOne(html, '<main id="content">', '<main id="content">' + crumbs);
    const marker = '<section class="business-plan" id="plans"';
    html = replaceOne(html, marker, guide(tool, source) + marker);
  } else html = productPage(html);
  html = replaceOne(html, /<title>[^<]+<\/title>/, '<title>' + esc(title) + '</title>');
  for (const [name, value] of Object.entries({
    description, "og:title": title, "og:description": description,
    "twitter:title": title, "twitter:description": description,
  })) {
    const prefix = '<meta ' + (name.startsWith('og:') ? 'property' : 'name') + '="' + name + '" content="';
    html = replaceOne(html, new RegExp(prefix + '[^"]*">'), prefix + esc(value) + '">');
  }
  html = replaceOne(html, /<script type="application\/ld\+json">[^<]*<\/script>/,
    '<script type="application/ld+json">' + json(graph(tool, source, title, description)) + '</script>');
  return replaceOne(html, '</head>',
    '<meta name="robots" content="index, follow, max-image-preview:large">' +
    '<link rel="alternate" type="application/json" href="https://neuralint.io/apps/catalog.json" title="NeuralInt app catalog"></head>');
}
