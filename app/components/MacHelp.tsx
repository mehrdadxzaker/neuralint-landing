import { LegalSection } from "./AppLegalPage";
import type { MacRelease } from "../content/mac";

export function MacLicenseHelp({ release }: { release: MacRelease }) {
  return <LegalSection id="direct-mac" title="Direct download and billing">
    {release.preview ? <p>Activation and purchases are not open yet. {release.preview.access}</p>
      : !release.ready && <p>Direct downloads and purchases from NeuralInt are coming soon.</p>}
    {release.archive && <p>{release.archive.note} <a href={"/apps/" + release.slug + "/#pricing"}>Review the download details</a>.</p>}
    <p>The direct version comes from NeuralInt outside the Mac App Store. Install it at your own risk.
      If macOS blocks the app, keep security protections enabled and contact support.</p>
    {!release.ready && <h3>When purchases open</h3>}
    <p>Make sure the app opens on your Mac before checkout. Save your private license key before you pay through Stripe. After payment, enter that key
      {release.slug === "scrub" ? " in Settings → License" : " in the app"} to activate your purchase.
      Connect to the internet for activation and periodic license checks.</p>
    <p>{release.accountUrl
      ? <a href={release.accountUrl}>Manage your license and billing</a>
      : "Your NeuralInt account page will let you manage your license and billing"}.
      Use the same key to check payment status or cancel monthly renewal. If payment is pending,
      check your status again before making another purchase. Keep the key out of support messages.</p>
    <p>Apple handles Mac App Store purchases separately. <a href="/apps/terms/#direct-mac">Read the direct purchase terms</a>.</p>
  </LegalSection>;
}

export function MacLicensePrivacy() {
  return <LegalSection id="direct-mac" title="Direct purchases from NeuralInt">
    <p>Stripe hosts checkout and processes billing details for the direct Mac version.
      NeuralInt receives payment status and identifiers to manage your license, renewals and refunds.
      Stripe handles your full card details. See <a href="https://stripe.com/privacy">Stripe’s privacy policy</a>.</p>
    <p>NeuralInt uses your private license key to verify account access. The app contacts NeuralInt
      during activation and periodically to confirm the license. These checks do not send your files,
      recordings or system readings.</p>
  </LegalSection>;
}
