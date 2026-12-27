import { MacLicensePrivacy } from "../../../components/MacHelp";
import type { Metadata } from "next";
import { AppLegalPage, AppPageLinks, LegalSection } from "../../../components/AppLegalPage";
import { getApp } from "../../../content/apps";

const app = getApp("scrub");
export const metadata: Metadata = {
  alternates: { canonical: "/apps/scrub/privacy/" },
  title: "Scrub for AI Agents Privacy Policy",
  description: "How Scrub for AI Agents handles local system readings, folder access, cache recovery, and support correspondence.",
};

const sections = [
  { id: "on-device", label: "Processing on your Mac" },
  { id: "folder-access", label: "Folder access and recovery" },
  { id: "direct-mac", label: "Direct purchases" },
  { id: "support", label: "Support correspondence" },
];

export default function ScrubPrivacyPage() {
  return <AppLegalPage app={app} eyebrow="Scrub · Privacy" title="Scrub for AI Agents Privacy Policy"
    lede="Scrub processes resource readings and cleans supported caches locally on your Mac."
    updated="December 27, 2026" sections={sections}>
    <LegalSection id="on-device" title="Processing on your Mac">
      <p>Scrub processes storage sizes, tracked file and folder names, running app information, memory readings,
        and listening local TCP port readings. The readings stay on your Mac.</p>
      <p>Scrub stores the latest report, approved folder permissions, and recovery records in its local app container.</p>
      <p>The direct version stores an activated license key and its most recent verification in macOS Keychain.
        It sends the product name and license key to NeuralInt for verification. Choose
        {" "}<strong>Settings → License → Remove key</strong> to remove the key from this Mac.
        Removing a key does not cancel billing.</p>
    </LegalSection>
    <LegalSection id="folder-access" title="Folder access and recovery">
      <p>You choose which folders Scrub can access. Scrub checks storage and estimates archive savings locally.
        Licensed cleanup can move eligible caches or generated folders into Recovery.
        Select <strong>Forget Cache Folder Access</strong> in Scrub’s settings to remove those cache folder grants.
        You can grant access again to inspect the folders or restore eligible cache files.</p>
      <p>Scrub normally keeps staged cache files recoverable for at least three days. You can choose to permanently
        delete eligible items early. Eligible caches may be removed automatically after the recovery window.
        Staged files occupy storage until removal finishes. You can restore eligible items without a license.</p>
    </LegalSection>
    <MacLicensePrivacy />
    <LegalSection id="support" title="Support correspondence">
      <p>If you email <a href="mailto:mehrdadz@neuralint.io?subject=Scrub%20privacy">mehrdadz@neuralint.io</a>,
        we use the information you send to respond to your request. Keep private file contents and account credentials
        out of support messages.</p>
      <AppPageLinks app={app} />
    </LegalSection>
  </AppLegalPage>;
}
