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
      availability: app.available ? "available" : (app.availabilityStatus ?? "pending-approval"),
      downloadUrl: app.available ? app.storeUrl : null,
      priceUSD: app.available ? app.price : null,
      pricing: app.pricing, requirements: app.requirements, features: app.features,
      ...(app.hasLocalPolicies ? { supportUrl: appUrl(app) + "support/", privacyUrl: appUrl(app) + "privacy/" } : {}),
    })), compliance],
  });
}
