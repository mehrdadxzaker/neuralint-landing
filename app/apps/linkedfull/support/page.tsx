import type { Metadata } from "next";
import { AppLegalPage, AppPageLinks, LegalSection } from "../../../components/AppLegalPage";
import { getApp } from "../../../content/apps";

const app = getApp("linkedfull");

export const metadata: Metadata = {
  alternates: { canonical: "/apps/linkedfull/support/" },
  title: "LinkedFull Support",
  description: "Contact LinkedFull support and get help with the LinkedFull 2.0 TestFlight wardrobe, photos, and outfit previews.",
};

const sections = [
  { id: "help", label: "Contact support" },
  { id: "preview", label: "Preview an outfit" },
  { id: "account", label: "Sign-in and account settings" },
  { id: "photos", label: "Remove photos and looks" },
];

export default function LinkedFullSupportPage() {
  return (
    <AppLegalPage app={app} eyebrow="LinkedFull · Support" title="LinkedFull Support"
      lede="Get help with an earlier version of LinkedFull or the LinkedFull 2.0 TestFlight app."
      updated="December 2, 2026" sections={sections}>
      <LegalSection id="help" title="Contact support">
        <p>Email <a href="mailto:mehrdadz@neuralint.io">mehrdadz@neuralint.io</a> for help, including questions about an earlier account or purchase. Include your app version, iPhone model, iOS version, and the steps you tried. Leave personal photos and passwords out of the message.</p>
      </LegalSection>
      <LegalSection id="preview" title="Preview an outfit in the 2.0 beta">
        <p>Add a garment in <strong>Wardrobe</strong> or try the bundled sample overshirt. Choose up to three pieces in <strong>Fitting room</strong>. Open <strong>Style profile</strong> to select your photo or a mannequin. Tap <strong>Preview outfit</strong> and save the result to <strong>Looks</strong>.</p>
        <p>In a beta with server AI try-on enabled, select <strong>Sign in for AI try-on</strong> in Fitting room and verify your invited email address. Tap <strong>Generate try-on</strong> and follow the prompt to enable AI try-on.</p>
        <p>If a preview fails, try a front-facing photo with one person and the area the clothing covers in frame. Use a full-body photo for bottoms or one-piece garments. Use a clear garment photo with a simple background.</p>
      </LegalSection>
      <LegalSection id="account" title="Sign-in and account settings">
        <p>If your beta offers email sign-in, tap <strong>Sign in</strong> in Wardrobe and enter your invited email address. Check your inbox for a one-time code that expires after 10 minutes. If it expires, request a new code in the app.</p>
        <p>Open <strong>Account</strong> in Wardrobe to sign out or choose <strong>Delete account</strong>. Your wardrobe and saved looks stay on the iPhone after you delete your account. For details about photos used to generate try-ons, see the <a href="/apps/linkedfull/privacy/#ai-try-on">LinkedFull privacy policy</a>.</p>
      </LegalSection>
      <LegalSection id="photos" title="Remove photos and looks in the 2.0 beta">
        <p>Open <strong>Style profile</strong>, choose <strong>Your photo</strong>, then tap <strong>Remove photo</strong>. Use the remove action on a garment or saved look to delete the app&apos;s copy. Your original photo stays in Photos.</p>
        <AppPageLinks app={app} />
      </LegalSection>
    </AppLegalPage>
  );
}
