import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import ThemeToggle from "../components/ThemeToggle";
import { apps, appUrl, siteOrigin } from "../content/apps";
import { compliance } from "../content/compliance";
import StructuredData from "../components/StructuredData";
import PersianAppsBanner from "../components/PersianAppsBanner";
import PersianText from "../components/PersianText";
import { BrandMark, SiteMobileMenu } from "../components/SiteNavigation";
import DestinationIcon from "../components/DestinationIcon";

const title = "Persian keyboards, business compliance and everyday apps";
const description = "Explore NeuralInt apps for Persian typing, scanning and dictation, focus and family routines. Try 11 free U.S. business compliance checks in your browser.";
export const metadata: Metadata = {
  alternates: { canonical: "/apps/" }, title, description,
  openGraph: { title, description, url: "https://neuralint.io/apps/", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};
const capabilities: Record<string, string[]> = {
  ava: ["Apple silicon · macOS 26+", "Local speech recognition", "File and live captions"],
  scrub: ["Apple silicon or Intel · macOS 14+", "Local scans"],
  "persian-scan": ["iPhone & iPad", "Offline OCR", "Searchable PDFs"],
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
  mainEntity: { "@type": "ItemList", itemListElement: [...apps.map((app, index) => ({
    "@type": "ListItem", position: index + 1, name: app.listingName, url: appUrl(app),
  })), { "@type": "ListItem", position: apps.length + 1, name: compliance.name, url: compliance.url }] },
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
                  {app.mac ? <span>{app.mac.ready ? "Direct download" : app.mac.preview ? "Limited Mac preview" : "Direct download coming soon"}</span>
                    : !app.available && <span>{app.availabilityLabel ?? "Not yet available"}</span>}
                  {(capabilities[app.slug] ?? app.features.slice(0, 3)).map((capability) => (
                    <span key={capability}>{capability}</span>
                  ))}
                </div>
              </div>
              {app.hasLocalPolicies && <div className="app-card-links">
                  {app.mac && <a href={appUrl(app) + "#pricing"}>{app.mac.ready ? "Download and pricing" : app.mac.preview ? "Preview download and pricing" : "Planned pricing"}</a>}
                  <a href={appUrl(app) + "privacy/"} aria-label={`Privacy for ${app.name}`}>Privacy</a>
                  <a href={appUrl(app) + "support/"} aria-label={`Support for ${app.name}`}>Support</a>
              </div>}
            </article>
          ))}
        </section>

        <section className="apps-business" aria-labelledby="business-title">
          <div>
            <p className="eyebrow">For businesses</p>
            <h2 id="business-title"><a href={compliance.url}>{compliance.name}</a></h2>
          </div>
          <p>Try 11 free checks for U.S. businesses. Calculate an <a href="/compliance/professional/">overtime premium</a>,
            check a <a href="/compliance/construction/">certified payroll deadline</a> or review a shipping delay.
            Explore a sample action plan without signing up.</p>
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
