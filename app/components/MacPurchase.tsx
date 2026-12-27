import type { MacRelease } from "../content/mac";

export default function MacPurchase({ name, system, release }: {
  name: string;
  system: string;
  release: MacRelease;
}) {
  const { plans, preview, downloadUrl, comparison, accountUrl } = release;
  return <section id="pricing" className="mac-purchase" aria-label={name + " direct download and pricing"}>
    {preview && <div className="mac-notice" id="download-warning">
      <h2>Activation and purchases are not open yet</h2>
      <p>{preview.access}</p>
      <p>{preview.note} Download directly from NeuralInt outside the Mac App Store at your own risk.
        Keep macOS security protections enabled.</p>
    </div>}
    <div className="mac-download">
      {downloadUrl
        ? <a className="button primary" href={downloadUrl} aria-describedby={preview ? "download-warning" : undefined}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>
            </svg>
            {"Download " + name + " for Mac"}
          </a>
        : <strong>Direct download coming soon</strong>}
      <span>{preview && preview.size + " · "}{system}</span>
    </div>
    {preview
      ? <p className="mac-checksum">SHA-256 <code>{preview.sha256}</code></p>
      : <p>Installing {name} directly from NeuralInt outside the Mac App Store is at your own risk.
          Keep macOS security protections enabled. You need a paid license to use the app.</p>}

    {!release.ready && <h2 className="mac-planned">Planned pricing</h2>}
    <div className="mac-plans">
      {plans.map(plan => <div className="mac-plan" key={plan.term}>
        <h2>{plan.label}</h2>
        <div className="mac-price">
          {plan.term === "once" && comparison && <span className="mac-saving">
            <s><span className="sr-only">Regular price </span>{comparison.regular}</s>
            <strong>{comparison.discount}% off</strong>
          </span>}
          <span>{plan.price}</span>
          <small>{plan.term === "monthly" ? "per month" : "once"}</small>
        </div>
        <p>{plan.term === "monthly" ? "Renews monthly until you cancel." : "One payment with no renewal."}</p>
        {plan.url && <a className="button secondary" href={plan.url}>
          {plan.term === "monthly" ? "Subscribe monthly" : "Buy once"} <span aria-hidden="true">↗</span>
        </a>}
      </div>)}
    </div>

    <p>Prices are in USD. {release.ready ? "Stripe processes payments." : "Stripe will process payments when sales open."} There’s no free trial.
      Both licenses require internet access for activation and periodic checks.</p>
    <div className="mac-links">
      {accountUrl && <a href={accountUrl}>Manage license and billing</a>}
      <a href="/apps/terms/#direct-mac">Direct purchase terms</a>
    </div>
  </section>;
}
