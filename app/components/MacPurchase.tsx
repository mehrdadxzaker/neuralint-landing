import type { MacRelease } from "../content/mac";

export default function MacPurchase({ name, system, release }: {
  name: string;
  system: string;
  release: MacRelease;
}) {
  const { plans, archive, preview, downloadUrl, comparison, accountUrl } = release;
  const notarized = archive?.signing === "notarized";
  return <section id="pricing" className="mac-purchase" aria-label={name + " direct download and pricing"}>
    {archive && <div className="mac-notice" id="download-warning">
      <h2>{preview ? "Activation and purchases are not open yet" : notarized ? "Install " + name + " on your Mac" : "Try opening " + name + " before checkout"}</h2>
      {preview ? <p>{preview.access}</p> : notarized
        ? <p>Unzip the download, drag {name} to Applications and open it before you pay.
          {release.slug === "scrub" && " Look for the brush in your menu bar."}</p>
        : <p>Download the app and make sure it opens on your Mac.
        {" "}<strong>If macOS blocks it, do not pay.</strong></p>}
      <p>{archive.note} Download directly from NeuralInt outside the Mac App Store at your own risk.
        Keep macOS security protections enabled.</p>
      {release.ready && <p>{release.slug === "scrub"
        ? "Inspection, archive estimates and restoring eligible items are free. Cleanup and replacing files with archives require a license."
        : "You can open, edit and export existing Avā projects for free. New speech processing requires a license."}</p>}
      {archive.model && <p>Speech recognition requires a separate {archive.model.size} Persian model download
        from {archive.model.host} in <a href={"/apps/" + release.slug + "/support/#setup"}>Setup &amp; access</a>.</p>}
    </div>}
    <div className="mac-download">
      {downloadUrl
        ? <a className="button primary" href={downloadUrl} aria-describedby={archive ? "download-warning" : undefined}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>
            </svg>
            {"Download " + name + " for Mac"}
          </a>
        : <strong>Direct download coming soon</strong>}
      <span>{archive && archive.size + " " + archive.format + " · "}{system}</span>
    </div>
    {archive
      ? <>
          <p className="mac-checksum">App SHA-256 <code>{archive.sha256}</code></p>
          {archive.model && <p className="mac-checksum">Model SHA-256 <code>{archive.model.sha256}</code></p>}
        </>
      : <p>Installing {name} directly from NeuralInt outside the Mac App Store is at your own risk.
          Keep macOS security protections enabled. A license is required for paid features.</p>}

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
        {plan.url && <a className="button secondary" href={plan.url} aria-describedby="download-warning">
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
