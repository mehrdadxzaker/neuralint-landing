import { AppLegalPage, AppPageLinks, LegalSection } from "./AppLegalPage";
import StructuredData from "./StructuredData";
import { type AppInfo, productStructuredData } from "../content/apps";
import PersianText from "./PersianText";
import MacPurchase from "./MacPurchase";

export default function AppProductPage({ app, headline, updated = "November 10, 2026" }: { app: AppInfo; headline?: string; updated?: string }) {
  const title = headline ?? app.listingName;
  return <>
    <StructuredData data={productStructuredData(app)} />
    <AppLegalPage app={app} eyebrow={"NeuralInt apps · " + (headline ? app.listingName : app.accentLabel)}
      title={app.mac ? <span className="mac-title">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={app.image} width="112" height="112" alt="" />
        <span>{title}</span>
      </span> : title} lede={app.description} updated={updated}
      hero={app.mac ? <MacPurchase name={app.name} system={app.operatingSystem} release={app.mac} /> : <div className="app-product-intro">
        {/* Product icon. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={app.image} width="112" height="112" alt={app.name + " app icon"} />
        <div>
          {app.available ? <a className="button primary" href={app.storeUrl}>Download {app.name} on the App Store <span aria-hidden="true">↗</span></a>
            : <p className="eyebrow">{app.availabilityLabel ?? "Public download pending"}</p>}
          <p>{app.pricing}</p>
        </div>
      </div>}
      sections={[{ id: "features", label: "What it does" }, { id: "getting-started", label: "Getting started" }, { id: "requirements", label: "Requirements" }, { id: "questions", label: "Common questions" }]}>
      <LegalSection id="features" title={app.mac?.preview ? "Features of the full version" : "What you can do with " + app.name}><ul>{app.features.map(feature => <li key={feature}><PersianText text={feature} /></li>)}</ul></LegalSection>
      <LegalSection id="getting-started" title="Getting started"><ol>{app.steps.map(step => <li key={step}>{step}</li>)}</ol></LegalSection>
      <LegalSection id="requirements" title="Requirements and availability">
        <p>{app.requirements}</p>
        {app.mac ? <>
          <p>{app.pricing} <a href="#pricing">Compare licenses</a>.</p>
          <p>{app.available ? <a href={app.storeUrl}>View {app.name} on the Mac App Store</a> : app.availabilityLabel + "."} Apple handles App Store purchases separately. A direct license works only with the NeuralInt download.</p>
        </> : <p>{app.pricing}</p>}
      </LegalSection>
      <LegalSection id="questions" title="Common questions">{app.questions.map(item => <div key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></div>)}</LegalSection>
      {app.hasLocalPolicies ? <AppPageLinks app={app} /> : <p>See the <a href={app.storeUrl}>LinkedFull App Store listing</a> for developer information, privacy details, and current availability.</p>}
    </AppLegalPage>
  </>;
}
