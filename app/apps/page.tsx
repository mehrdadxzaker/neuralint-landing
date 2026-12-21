import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import ThemeToggle from "../components/ThemeToggle";
import { apps, appUrl, siteOrigin } from "../content/apps";
import StructuredData from "../components/StructuredData";
import PersianAppsBanner from "../components/PersianAppsBanner";
import PersianText from "../components/PersianText";
import { BrandMark, SiteMobileMenu } from "../components/SiteNavigation";
import DestinationIcon from "../components/DestinationIcon";

const title = "Persian Keyboards, Focus & Family Apps";
const description = "Explore NeuralInt apps: Avā Persian dictation and captions for Mac, Persian Ink handwriting, Persian Swipe typing, Trailhead focus sessions, Lady family routines, and LinkedFull fashion search.";
export const metadata: Metadata = {
  alternates: { canonical: "/apps/" }, title, description,
  openGraph: { title, description, url: "https://neuralint.io/apps/", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};
const capabilities: Record<string, string[]> = {
  ava: ["Apple silicon · macOS 26+", "Local speech recognition", "File and live captions"],
  "persian-ink": ["Apple Pencil", "Offline after setup", "US$1.99 once"],
  "persian-swipe": ["Persian swipe typing", "On-device learning", "No Full Access"],
  trailhead: ["Focus timer", "Screen Time", "Live Activities"],
  lady: ["Family reminders", "Google Cast", "No recordings"],
  linkedfull: ["AI fashion search", "Photo inspiration", "Virtual try-on"],
};

const directoryData = {
  "@context": "https://schema.org", "@type": "CollectionPage",
  "@id": siteOrigin + "/apps/#directory", name: title, description,
  url: siteOrigin + "/apps/", publisher: { "@id": siteOrigin + "/#organization" },
  mainEntity: { "@type": "ItemList", itemListElement: apps.map((app, index) => ({
    "@type": "ListItem", position: index + 1, name: app.listingName, url: appUrl(app),
  })) },
};

export default function AppsPage() {
  return (
    <div className="app-legal-site app-neuralint">
      <StructuredData data={directoryData} />
      <a className="skip-link" href="#apps-content">Skip to content</a>
      <header className="shell topbar legal-topbar">
        <Link className="wordmark" href="/" aria-label="Neural Intelligence Labs home">
          <BrandMark />
          <span>Neural Intelligence Labs</span>
        </Link>
        <nav className="nav legal-nav" aria-label="Apps navigation">
          <Link href="/">Research</Link>
          <a href="mailto:mehrdadz@neuralint.io">Contact</a>
          <ThemeToggle />
        </nav>
        <SiteMobileMenu extraLinks={[["Contact", "mailto:mehrdadz@neuralint.io"]]} />
      </header>

      <main id="apps-content" className="shell apps-main" tabIndex={-1}>
        <PersianAppsBanner />
        <section className="apps-heading">
          <p className="eyebrow">NeuralInt · App factory</p>
          <h1>Useful software,<br />made with care.</h1>
          <p>
            NeuralInt is the product studio and business identity behind a growing
            family of focused, privacy-conscious apps. Each product has its own
            character; the craft, support standard, and quiet NeuralInt signature
            stay consistent.
          </p>
        </section>

        <section className="app-directory" aria-label="NeuralInt apps">
          {apps.map((app) => (
            <article className={`app-directory-card app-${app.slug}`} key={app.slug}>
              <div className="app-card-identity">
                <Image className="app-card-icon" src={app.image} alt="" width={128} height={128} unoptimized />
                <div className="app-card-heading">
                  <p className="app-card-label">{app.accentLabel}</p>
                  <h2><a href={appUrl(app)}>{app.listingName}</a></h2>
                </div>
                {app.available && <a className="app-card-store" data-destination="store" href={app.storeUrl} aria-label={`Open ${app.name} on the App Store`} title={`${app.name} on the App Store`}><DestinationIcon kind="store" /></a>}
              </div>
              <div className="app-card-content">
                <p className="app-card-summary"><PersianText text={app.description} /></p>
                <div className="app-capabilities">
                  {!app.available && <span>{app.availabilityLabel ?? "Not yet available"}</span>}
                  {(capabilities[app.slug] ?? app.features.slice(0, 3)).map((capability) => (
                    <span key={capability}>{capability}</span>
                  ))}
                </div>
              </div>
              {app.hasLocalPolicies && <div className="app-card-links">
                  <a href={appUrl(app) + "privacy/"} aria-label={`Privacy for ${app.name}`}>Privacy</a>
                  <a href={appUrl(app) + "support/"} aria-label={`Support for ${app.name}`}>Support</a>
              </div>}
            </article>
          ))}
        </section>

        <section className="apps-business" aria-labelledby="business-title">
          <div>
            <p className="eyebrow">For businesses</p>
            <h2 id="business-title">NeuralInt Compliance</h2>
          </div>
          <p>Check a license renewal, review a policy or flag a shipping delay.
            Try eleven free checks in your browser and export a sample action plan.</p>
          <a className="button secondary" href="/compliance/">Try a business check <span aria-hidden="true">↗</span></a>
        </section>

        <section className="apps-trust-band">
          <div>
            <span>One standard</span>
            <h2>Private by default. Clear when a service is involved.</h2>
          </div>
          <p>
            We minimize developer-operated accounts and analytics, explain every
            platform permission in plain language, and publish review paths that
            make app behavior inspectable.
          </p>
          <a className="button secondary" href="/apps/terms/">Read app terms</a>
        </section>
      </main>

      <footer className="shell footer legal-footer">
        <span>© 2026 Neural Intelligence Labs</span>
        <div className="legal-footer-links">
          <a href="/about/">About</a>
          <a href="/contact/">Contact</a>
          <a href="/privacy/">Website privacy</a>
          <a href="/apps/terms/">Terms</a>
          <a href="mailto:mehrdadz@neuralint.io">Support</a>
          <Link href="/">Research</Link>
        </div>
      </footer>
    </div>
  );
}
