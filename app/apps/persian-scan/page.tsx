import Image from "next/image";
import { AppLegalPage, AppPageLinks, LegalSection } from "../../components/AppLegalPage";
import StructuredData from "../../components/StructuredData";
import { appMetadata, getApp, productStructuredData } from "../../content/apps";
import ScanAvailability from "./ScanAvailability";
import { persianScanRelease as release } from "./release";

const app = getApp("persian-scan");
export const metadata = appMetadata(app);
const screens = [
  { name: "Lines", file: "select", alt: "Three lines selected on a Persian reading circle invitation in Persian Scan on iPhone" },
  { name: "Text", file: "text", alt: "The same page as editable right-to-left text" },
  { name: "فارسی", file: "farsi", alt: "Persian Scan with its controls and transcript in Persian" },
];

function ScanPreview() {
  return (
    <fieldset className="scan-preview">
      <legend className="sr-only">Preview Persian Scan on iPhone</legend>
      {screens.map(({ name, file, alt }, i) => (
        <label key={file}>
          <input type="radio" name="scan-view" aria-label={name} defaultChecked={i === 0} />
          <span lang={file === "farsi" ? "fa" : "en"}>{name}</span>
          <Image src={"/apps/persian-scan/" + file + ".webp"} width={660} height={1434}
            alt={alt} unoptimized loading="eager" fetchPriority={i === 0 ? "high" : "low"} />
        </label>
      ))}
    </fieldset>
  );
}

export default function PersianScanPage() {
  return (
    <>
      <StructuredData data={productStructuredData(app)} />
      <AppLegalPage app={app} updated="January 1, 2027"
        eyebrow={<>
          <Image className="scan-logo" src={app.image} width={76} height={76} alt="" unoptimized />
          <span className="scan-identity"><strong>Persian Scan</strong>Offline OCR · iPhone &amp; iPad</span>
        </>}
        title="Copy Persian text from a photo."
        lede="Scan a printed page, open a screenshot or choose a PDF. Tap the lines you need or edit the whole page."
        hero={<>
          <div className="scan-intro">
            <p className="scan-fa" lang="fa" dir="rtl">متن فارسی را از عکس و سند کپی کنید.</p>
            <a className="scan-sample" href={release.sample}>Open the sample PDF <span aria-hidden="true">↗</span></a>
            <ScanAvailability />
          </div>
          <ScanPreview />
        </>}
        sections={[
          { id: "lines", label: "Copy a passage" },
          { id: "compare", label: "Review on iPad" },
          { id: "export", label: "Search and share" },
          { id: "privacy", label: "Privacy and access" },
          { id: "start", label: "Get Persian Scan" },
        ]}>
        <LegalSection id="lines" title="Copy a passage in the order you read it.">
          <p>Say a friend sends you a photo of an invitation. You want the meeting time and address. Choose the picture in Persian Scan, switch to Original and tap just those two lines. Now you can paste them into a calendar event.</p>
          <p>For a screenshot with several columns, crop to the passage you want and read it again. Join broken lines or switch to Persian <bdi dir="rtl" lang="fa">ی</bdi> and <bdi dir="rtl" lang="fa">ک</bdi> before copying.</p>
        </LegalSection>
        <LegalSection id="compare" title="Check the text alongside the original.">
          <p>On a wide iPad, the page and the editable Persian text sit side by side. On iPhone, switch between Text and Original. Highlight numbers and uncertain lines, then check names, dates and figures against the page.</p>
          <figure className="scan-tablet">
            <Image src="/apps/persian-scan/ipad.webp" width={1032} height={1376} alt="Persian Scan showing a print invitation and its editable Persian transcript side by side on iPad" unoptimized />
            <figcaption>The <a href={release.sample}>reading circle invitation</a> in Persian Scan on iPad.</figcaption>
          </figure>
          <p>Clear, printed Persian works best. Handwriting, calligraphy and tables can be unreliable. For writing with Apple Pencil on iPad, see <a href="/apps/persian-ink/">Persian Ink</a>.</p>
        </LegalSection>
        <LegalSection id="export" title="Find that page again.">
          <p>Choose up to 50 pages at a time from a PDF. Save a scan on your device and find it later by searching for a word in the text. Export a plain text file or keep the page images and their searchable text together in a PDF.</p>
        </LegalSection>
        <LegalSection id="privacy" title="The reading happens on your device.">
          <p>Both recognition models come with Persian Scan. Open a local file in airplane mode and you can still read, edit and copy the text. No sign-in, advertising or tracking. You decide when to share a copy. <a href="/apps/persian-scan/privacy/">Read the privacy policy</a>.</p>
        </LegalSection>
        <LegalSection id="start" title="Get Persian Scan">
          <p>{app.requirements}</p>
          {app.available
            ? <a className="button primary" href={app.storeUrl}>Download on the App Store</a>
            : <p>{app.availabilityLabel}. {app.pricing}</p>}
          <p><a href="/apps/persian-scan/support/#start">How to scan your first document</a> · <a href="/apps/persian-scan/support/#persian" dir="rtl" lang="fa">راهنمای فارسی</a></p>
        </LegalSection>
        <AppPageLinks app={app} />
      </AppLegalPage>
    </>
  );
}
