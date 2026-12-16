import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextCoreWebVitals,
  {
    settings: { next: { rootDir: ["apps/*/"] } },
    rules: {
      // The repository's client components intentionally start async data loads from effects;
      // this React Compiler diagnostic flags the pre-await loading state in those helpers.
      "react-hooks/set-state-in-effect": "off",
      // App Router workspaces do not have a root /pages directory for this Pages Router rule.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  globalIgnores([
    "**/.next*/**",
    "**/.turbo/**",
    "**/node_modules/**",
    "**/coverage/**",
    "**/playwright-report/**",
    "**/test-results/**",
    "**/next-env.d.ts",
  ]),
]);
