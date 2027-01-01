import type { Metadata } from "next";
import { AppLegalPage, AppPageLinks, LegalSection } from "../../../components/AppLegalPage";
import { getApp } from "../../../content/apps";

const app = getApp("persian-scan");
export const metadata: Metadata = {
  title: "Persian Scan Privacy Policy",
  description: "How Persian Scan handles camera input, selected images, PDFs, saved scans, clipboard text and exports on your iPhone or iPad.",
  alternates: { canonical: "/apps/persian-scan/privacy/" },
};

export default function Privacy() {
  return (
    <AppLegalPage app={app} eyebrow="Persian Scan · Privacy policy" title="Your pages stay on your device."
      lede="NeuralInt collects no data through Persian Scan. Your iPhone or iPad reads each page using models included in the app."
      updated="January 1, 2027" sections={[
        { id: "input", label: "Camera and files" },
        { id: "storage", label: "Storage and deletion" },
        { id: "export", label: "Copying and sharing" },
        { id: "support", label: "Purchases and support" },
      ]}>
      <LegalSection id="input" title="Camera and files">
        <p>Persian Scan asks for camera access when you choose Scan document. Photos and Files use the system pickers, which give the app access to the items you select. You can change camera access in Settings.</p>
        <p>Recognition runs locally. We have no account system, advertising, tracking or analytics in the app. We receive no scans or recognized text. If you choose a file stored in iCloud or another provider, your device may download it from that service.</p>
      </LegalSection>
      <LegalSection id="storage" title="Storage and deletion">
        <p>The app makes temporary copies while it reads and exports a document. Use Save to keep the processed page images and text in the app’s local library. These files use iOS file protection and are excluded from backups. Persian Scan does not sync the library between devices.</p>
        <p>Open Saved scans, swipe a row and confirm Delete to remove a saved scan. Deleting the app removes its local library. The original items you selected and any copies you exported elsewhere remain under your control.</p>
      </LegalSection>
      <LegalSection id="export" title="Copying and sharing">
        <p>Copy places text on this device’s clipboard. Export sends a copy to the app or destination you choose. That service’s privacy practices then apply. A searchable PDF includes a page image as well as a text layer. Changing the text does not hide words in the image. Check both before sharing.</p>
      </LegalSection>
      <LegalSection id="support" title="Purchases and support">
        <p>Apple handles purchases through the App Store. Links to support and privacy open in a browser and follow our <a href="/privacy/">website privacy policy</a>.</p>
        <p>If you email <a href="mailto:mehrdadz@neuralint.io">mehrdadz@neuralint.io</a>, we use the details you send to respond to your request. Please leave out private documents. You can request deletion of support correspondence or ask a privacy question at the same address.</p>
      </LegalSection>
      <AppPageLinks app={app} />
    </AppLegalPage>
  );
}
