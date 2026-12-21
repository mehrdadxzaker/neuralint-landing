import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The static export contains copies of compiled files. NeuralInt Compliance ships
    // a production bundle from its own TypeScript and browser tests.
    "static-site/**",
    "public/compliance/assets/tools.js",
  ]),
]);

export default eslintConfig;
