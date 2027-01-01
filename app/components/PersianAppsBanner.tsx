import Link from "next/link";

export default function PersianAppsBanner() {
  return (
    <aside className="persian-apps-banner" aria-label="Persian tools and research by NeuralInt">
      <div className="persian-banner-intro">
        <span>Proper Persian typography</span>
        <a href="/persian-keyboards/">Persian keyboards for iPhone &amp; iPad <span aria-hidden="true">↗</span></a>
        <p>Browse our <Link href="/#models">published Persian models</Link>.</p>
      </div>
      <nav className="persian-banner-links" aria-label="Persian apps">
        <a href="/apps/persian-swipe/">Persian Swipe <span>Swipe &amp; tap</span></a>
        <a href="/apps/persian-ink/">Persian Ink <span>Apple Pencil · iPad</span></a>
        <a href="/apps/persian-scan/">Persian Scan <span>Offline OCR</span></a>
        <a className="persian-language-link" href="/fa/" hrefLang="fa">Guide in Persian</a>
      </nav>
    </aside>
  );
}
