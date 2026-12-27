import { mac } from "../../../content/mac";
import { MacLicenseHelp } from "../../../components/MacHelp";
import type { Metadata } from "next";
import { AppLegalPage, AppPageLinks, LegalSection } from "../../../components/AppLegalPage";
import { getApp } from "../../../content/apps";

const app = getApp("scrub");
export const metadata: Metadata = {
  alternates: { canonical: "/apps/scrub/support/" },
  title: "Scrub for AI Agents Support",
  description: "Get help with folder access, verified cache cleanup and recovery, memory readings, and listening TCP ports in Scrub for Mac.",
};

const sections = [
  { id: "direct-mac", label: "Direct download and billing" },
  { id: "folder-access", label: "Choose folders" },
  { id: "recovery", label: "Restore a cache" },
  { id: "background", label: "Background checks" },
  { id: "contact", label: "Get help" },
];

export default function ScrubSupportPage() {
  return <AppLegalPage app={app} eyebrow="Scrub · Support" title="Scrub for AI Agents Support"
    lede="Open Scrub from Applications, then click the brush icon in the Mac menu bar."
    updated="December 27, 2026" sections={sections}>
    <MacLicenseHelp release={mac.scrub} />
    <LegalSection id="folder-access" title="Choose folders">
      <p>In <strong>Scrub settings</strong>, select <strong>Choose folders</strong>. Choose the containing folder of a supported
        app cache so Scrub can check it. You can also select a folder to see what is using storage there.</p>
      <p>If the app is using its cache, select the waiting option and quit the app normally when you are ready.
        Scrub continues after the app and its helpers close.</p>
    </LegalSection>
    <LegalSection id="recovery" title="Restore a cache">
      <p>Open <strong>Cache files</strong> and find the item under <strong>In recovery</strong>. Choose <strong>Restore</strong>
        while the owning app is closed. If access was revoked, select the original containing folder again.
        Scrub keeps any existing replacement cache in place.</p>
      <p>The recovery list shows which items are restorable. A staged cache still occupies disk space during its recovery
        window. If removal was interrupted after the window expired, Scrub shows that state and can retry removal.</p>
    </LegalSection>
    <LegalSection id="background" title="Background checks">
      <p>Scrub checks resources while it’s running. Turn on <strong>Open at Login</strong> in Scrub’s settings to start it
        each time you sign in to your Mac.</p>
      <p>Scrub runs locally and shows memory use and listening TCP ports. It cleans verified supported cache files.</p>
    </LegalSection>
    <LegalSection id="contact" title="Get help">
      <p>Email <a href="mailto:mehrdadz@neuralint.io?subject=Scrub%20support">mehrdadz@neuralint.io</a>. Include your Scrub
        version, macOS version, and what you saw so we can help.</p>
      <AppPageLinks app={app} />
    </LegalSection>
  </AppLegalPage>;
}
