// Set ready only after verifying the download, activation and both Stripe prices.
// The owner confirmed both regular prices. Keep the preview metadata in sync
// with the archive independently of the checkout switch.
const signingNotes = {
  local: "This preview is locally signed and not notarized. macOS may block it.",
  "developer-id": "This preview is signed with Developer ID and is not notarized. macOS may block it.",
  notarized: "This preview is signed with Developer ID and notarized by Apple.",
};
const releases = {
  ava: {
    ready: false, showComparison: true, monthly: 833, once: 17499, regular: 24999,
    preview: {
      signing: "local" as keyof typeof signingNotes,
      size: "2.78 GB",
      sha256: "aba79d664449d8f3614cc27c0c48f7a51c0f5c9d0f27873a1d587c86d8e05289",
      access: "You can open, edit and export existing Avā projects. Paid processing features are unavailable.",
    },
  },
  scrub: { ready: false, showComparison: true, monthly: 499, once: 9900, regular: 12000, preview: null },
};

const origin = "https://mac.neuralint.io";
const usd = (cents: number) => "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0);

function macRelease(slug: keyof typeof releases) {
  const { ready, showComparison, monthly, once, regular } = releases[slug];
  const archive = releases[slug].preview;
  const preview = !ready && archive ? {...archive, note: signingNotes[archive.signing]} : null;
  const prices = { monthly, once };
  const plans = (["monthly", "once"] as const).map(term => ({
    term,
    label: term === "monthly" ? "Monthly" : "One-time purchase",
    price: usd(prices[term]),
    priceUSD: prices[term] / 100,
    url: ready ? origin + "/buy/" + slug + "/" + term : null,
  }));
  return {
    slug, ready, preview, plans,
    pricing: (ready ? "Direct" : "Planned direct") + " pricing in USD is " + usd(monthly) + " a month or " + usd(once) + " once.",
    comparison: showComparison ? {
      regular: usd(regular), discount: Math.round(1000 * (regular - once) / regular) / 10,
    } : null,
    accountUrl: ready ? origin + "/account/" + slug : null,
    downloadUrl: ready || preview ? origin + "/download/" + slug : null,
  };
}

export const mac = { ava: macRelease("ava"), scrub: macRelease("scrub") };
export type MacRelease = ReturnType<typeof macRelease>;
