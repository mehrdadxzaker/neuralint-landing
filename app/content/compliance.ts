import guide from "./compliance.json";

// The public tools work without an App Store installation or a paid plan.
const { topics, title, ...product } = guide;
export const compliance = {
  ...product, title,
  planUrl: product.url + "#plans", privacyUrl: product.url + "#privacy",
  supportUrl: "https://neuralint.io/contact/",
  freeChecks: topics.map(tool => ({
    name: tool.name, description: tool.description, url: product.url + tool.slug + "/",
  })),
};
