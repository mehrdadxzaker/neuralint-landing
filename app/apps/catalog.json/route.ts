import { apps, appUrl } from "../../content/apps";
import { compliance } from "../../content/compliance";

export function GET() {
  return Response.json({
    name: "NeuralInt app catalog",
    url: "https://neuralint.io/apps/",
    apps: [...apps.map(app => ({
      name: app.listingName, slug: app.slug, url: appUrl(app),
      description: app.description, operatingSystem: app.operatingSystem,
      image: "https://neuralint.io" + app.image,
      applicationType: app.schemaType ?? "MobileApplication",
      availability: app.mac?.preview ? "preview" : app.mac?.ready || app.available ? "available" : (app.availabilityStatus ?? "pending-approval"),
      downloadUrl: app.mac?.downloadUrl ?? (app.available ? app.storeUrl : null),
      priceUSD: app.available && !app.mac?.ready ? app.price : null,
      ...(app.mac?.archive ? {archive: app.mac.archive} : {}),
      ...(app.mac?.preview ? {
        distribution: "direct", preview: app.mac.preview, purchasesAvailable: false, activationAvailable: false,
      } : app.mac?.ready ? {
        distribution: "direct",
        offers: app.mac.plans.map(({ term, priceUSD, url }) => ({ term, priceUSD, url })),
      } : {}),
      pricing: app.pricing, requirements: app.requirements, features: app.mac?.preview ? [app.mac.preview.access] : app.features,
      ...(app.hasLocalPolicies ? { supportUrl: appUrl(app) + "support/", privacyUrl: appUrl(app) + "privacy/" } : {}),
    })), compliance],
  });
}
