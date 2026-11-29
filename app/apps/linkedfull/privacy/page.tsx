import type { Metadata } from "next";
import { AppLegalPage, AppPageLinks, LegalSection } from "../../../components/AppLegalPage";
import { getApp } from "../../../content/apps";

const app = getApp("linkedfull");

export const metadata: Metadata = {
  alternates: { canonical: "/apps/linkedfull/privacy/" },
  title: "LinkedFull 2.0 Privacy Policy",
  description: "How LinkedFull 2.0 TestFlight handles photos, wardrobe scanning, retail browsing, and AI try-on.",
};

const sections = [
  { id: "photos", label: "Photos and outfit previews" },
  { id: "outfit-alerts", label: "Outfit alerts" },
  { id: "camera", label: "Wardrobe camera" },
  { id: "stores", label: "Retail sites" },
  { id: "ai-try-on", label: "AI try-on" },
  { id: "choices", label: "Storage and deletion" },
  { id: "testflight", label: "TestFlight and support" },
];

export default function LinkedFullPrivacyPage() {
  return (
    <AppLegalPage app={app} eyebrow="LinkedFull 2.0 · Privacy" title="LinkedFull 2.0 Privacy Policy"
      lede="This policy describes LinkedFull 2.0 TestFlight for iPhone."
      updated="November 29, 2026" sections={sections}>
      <LegalSection id="photos" title="Photos and outfit previews">
        <p>LinkedFull receives the photos you choose in the iPhone photo picker. Starting with build 3128, it saves garment copies, saved looks, and the optional personal photo you choose for your style profile on your iPhone. The app can also create a mannequin using your selected clothing size and optional shoe size.</p>
        <p>LinkedFull prepares daily outfit previews on your iPhone and temporarily caches today&apos;s and tomorrow&apos;s previews. Save a preview to <strong>Looks</strong> to keep it. Earlier builds kept the personal photo and unsaved previews in memory for the session. The app does not require a LinkedFull account.</p>
      </LegalSection>
      <LegalSection id="outfit-alerts" title="Outfit alerts">
        <p>If you turn on outfit alerts, LinkedFull schedules them on your iPhone. Alerts can show garment names and prepared mannequin previews on the Lock Screen, depending on your notification settings. Personal-photo previews stay out of alert attachments. You can turn alerts off in <strong>Today</strong> or change what appears in iPhone Settings.</p>
      </LegalSection>
      <LegalSection id="camera" title="Wardrobe camera">
        <p>With camera permission, LinkedFull processes the live view on your iPhone while you scan. It keeps candidate garment images for review during the scan. The live video stays on your iPhone and the app creates no video file. Only the images you confirm in the review are saved to your wardrobe.</p>
      </LegalSection>
      <LegalSection id="stores" title="Retail sites">
        <p>You can open retailer sites in a temporary in-app browser session. Visiting a site or importing a product photo from a page can make requests to that site or the providers it uses. Those sites and providers handle your activity under their own privacy policies. LinkedFull saves a product photo to your wardrobe when you confirm the addition.</p>
      </LegalSection>
      <LegalSection id="ai-try-on" title="AI try-on">
        <p>In supported internal builds, you can choose <strong>Enable AI try-on</strong>. This optional feature sends your selected reference and garment photos to the OpenAI Images API when you manually request an AI try-on. Automatic daily previews use on-device processing. Choose photos you have permission to use.</p>
        <p>You supply your own OpenAI project API key. LinkedFull keeps it in the app&apos;s iPhone Keychain and uses it to authenticate requests to OpenAI. You can turn AI try-on off or remove your key under <strong>Privacy Policy → AI try-on</strong>. Turning it off stops future requests. Your saved wardrobe and looks stay on your iPhone.</p>
        <p>OpenAI&apos;s API does not use request data for model training by default. OpenAI may retain data in abuse monitoring logs for up to 30 days by default, with exceptions described in its <a href="https://developers.openai.com/api/docs/guides/your-data">API data controls</a>. These controls also govern requests already processed by OpenAI.</p>
      </LegalSection>
      <LegalSection id="choices" title="Storage and deletion">
        <p>The app excludes its local wardrobe, profile photo, and saved looks from device backups. Use the remove action on a garment or saved look to delete the app&apos;s copy. To delete your profile photo and its cached previews, choose <strong>Remove photo</strong> in <strong>Style profile</strong>. Earlier builds let you clear the session photo in Fitting room. These actions leave original photos in your Photos library. Deleting LinkedFull removes its local library. Before deleting the app, use <strong>Remove saved key</strong> under <strong>Privacy Policy → AI try-on</strong> to clear your key from the iPhone Keychain.</p>
      </LegalSection>
      <LegalSection id="testflight" title="TestFlight and support">
        <p>The app has no developer-operated analytics, advertising, or tracking. Apple collects and shares crash logs and usage information through TestFlight, along with any feedback you submit. We use it to test and improve the app. See <a href="https://www.apple.com/legal/privacy/data/en/test-flight/">Apple&apos;s TestFlight privacy notice</a>.</p>
        <p>If you contact support, we receive your email address and anything you send. We use that information to answer your request and keep it as needed to follow up or meet legal obligations.</p>
        <p>For privacy questions about any version, or to request access to or deletion of your TestFlight data or support correspondence, email <a href="mailto:mehrdadz@neuralint.io">mehrdadz@neuralint.io</a>. Please leave personal photos out of your first message.</p>
        <AppPageLinks app={app} />
      </LegalSection>
    </AppLegalPage>
  );
}
