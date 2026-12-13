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
    // Vendored third-party build, not our source code.
    "public/vendor/**",
    // Plain browser scripts loaded via <script src>, not ES modules.
    "public/*.js",
    // Plain Node CommonJS orchestration scripts, not app source.
    "scripts/**",
  ]),
]);

export default eslintConfig;
