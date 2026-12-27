// Set ready only after verifying the download, activation and both Stripe prices.
// The owner confirmed both regular prices. Keep download metadata in sync
// with the archive independently of the checkout switch.
const signingNotes = {
  local: "The app is locally signed (ad hoc) and not notarized. macOS may block it.",
  "developer-id": "The app is signed with Developer ID and is not notarized. macOS may block it.",
  notarized: "The app is signed with Developer ID and notarized by Apple.",
};
export const persianModel = {
  size: "1.63 GB",
  sha256: "597650e8690ecded26dfb4a0c82038129e5c66ae8fcb83822e67742acbb77faa",
  host: "GitHub",
};
const releases = {
  ava: {
    ready: false, showComparison: true, monthly: 833, once: 17499, regular: 24999,
    archive: {
      signing: "local" as keyof typeof signingNotes,
      size: "1.28 GB", bytes: 1281780751, format: "ZIP",
      sha256: "252658d5fc84a94b26c67f89cedfc8b7d4349e4f8f75b7f46e6acfee8d0cc386",
      model: persianModel,
    },
    preview: {
      access: "You can open, edit and export existing Avā projects. Paid processing features are unavailable.",
    },
  },
  scrub: { ready: false, showComparison: true, monthly: 499, once: 9900, regular: 12000, archive: null, preview: null },
};

const origin = "https://mac.neuralint.io";
const usd = (cents: number) => "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0);

function macRelease(slug: keyof typeof releases) {
  const { ready, showComparison, monthly, once, regular } = releases[slug];
  const file = releases[slug].archive;
  const archive = file ? {...file, note: signingNotes[file.signing]} : null;
  const preview = !ready && archive ? releases[slug].preview : null;
  const prices = { monthly, once };
  const plans = (["monthly", "once"] as const).map(term => ({
    term,
    label: term === "monthly" ? "Monthly" : "One-time purchase",
    price: usd(prices[term]),
    priceUSD: prices[term] / 100,
    url: ready ? origin + "/buy/" + slug + "/" + term : null,
  }));
  return {
    slug, ready, archive, preview, plans,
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
