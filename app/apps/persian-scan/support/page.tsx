import type { Metadata } from "next";
import { AppLegalPage, AppPageLinks, LegalSection } from "../../../components/AppLegalPage";
import { getApp } from "../../../content/apps";
import ScanAvailability from "../ScanAvailability";
import { persianScanRelease as release } from "../release";

const app = getApp("persian-scan");
export const metadata: Metadata = {
  title: "Persian Scan Support",
  description: "Learn how to scan printed Persian, choose PDF pages, improve recognition, save and share scans, and get help on iPhone and iPad.",
  alternates: { canonical: "/apps/persian-scan/support/" },
};

export default function Support() {
  return (
    <AppLegalPage app={app} eyebrow="Persian Scan · Support" title="How to scan Persian text."
      lede={app.requirements} updated="January 1, 2027" hero={<ScanAvailability />} sections={[
        { id: "start", label: "Your first scan" },
        { id: "accuracy", label: "Improve the text" },
        { id: "save", label: "Save and export" },
        { id: "persian", label: "راهنمای فارسی" },
        { id: "contact", label: "Contact support" },
      ]}>
      <LegalSection id="start" title="Your first scan">
        <p>Open this <a href={release.sample}>two-page Persian invitation (PDF)</a> and save it to Files. In Persian Scan, tap Files, choose the invitation and tap Read 2 pages. Look for <bdi lang="fa" dir="rtl">نشست کتاب‌خوانی</bdi> on the first page.</p>
        <p>For printed paper, tap Scan document, allow camera access, and hold the page flat in even light. If you denied access, go to Settings → Privacy &amp; Security → Camera. For a screenshot, tap Photos and select the image. Download cloud files before going offline.</p>
        <p>For a long PDF, select up to 50 pages per pass. If a file won’t open, try a readable, unlocked copy saved on this device.</p>
      </LegalSection>
      <LegalSection id="accuracy" title="Improve the text">
        <p>Compare Text with Original, or use both views side by side on a wide iPad. Tap lines on the page in the order you want to copy them. To change the wording, edit the transcript.</p>
        <p>For a crowded screenshot, tap Crop or rotate, isolate the paragraph and tap Read. Text tools can join line breaks and standardize Persian <bdi lang="fa" dir="rtl">ی</bdi> and <bdi lang="fa" dir="rtl">ک</bdi>. Check names, dates and numbers by eye. Highlights are hints and can miss mistakes.</p>
        <p>Clear print works best. For a page with handwriting, calligraphy or tables, check the reading order and correct any mistakes before copying.</p>
      </LegalSection>
      <LegalSection id="save" title="Save and export">
        <p>Tap Save to keep a local copy. The folder on the home screen opens Saved scans, where you can search by title or text. Swipe a row and confirm Delete to remove it. Saved scans are excluded from backups. Export anything important before deleting the app.</p>
        <p>Tap Export to share a text file or searchable PDF. A PDF still contains the visible page image, even if you edit the recognized text. For a corrected transcript alone, choose Share text file.</p>
      </LegalSection>
      <LegalSection id="persian" title={<span lang="fa" dir="rtl">راهنمای فارسی</span>}>
        <div className="scan-fa" lang="fa" dir="rtl">
          <p>برای شروع، <a href={release.sample}>نمونهٔ فارسی</a> را در «فایل‌ها» ذخیره کنید. در برنامه گزینهٔ «فایل‌ها» را بزنید و سند را باز کنید. برای خواندن متن روی کاغذ، «اسکن سند» را انتخاب کنید.</p>
          <p>برای کپی کردن بخشی از متن، روی سطرهای تصویر اصلی به ترتیب دلخواه بزنید. نام‌ها، تاریخ‌ها و اعداد را با تصویر اصلی مقایسه کنید. پیش از پاک کردن برنامه، از اسناد مهم خود خروجی بگیرید.</p>
        </div>
      </LegalSection>
      <LegalSection id="contact" title="Contact support">
        <p>Email <a href="mailto:mehrdadz@neuralint.io?subject=Persian%20Scan%20support">mehrdadz@neuralint.io</a> with your device model, system version, app version and steps to reproduce the issue. Please leave out private documents and personal details. You can refer to a page of the sample PDF instead.</p>
      </LegalSection>
      <AppPageLinks app={app} />
    </AppLegalPage>
  );
}
