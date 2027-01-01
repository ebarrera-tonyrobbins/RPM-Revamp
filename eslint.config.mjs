import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Knowledge-base files, not the Next.js app.
    "course/**",
    "notes/**",
    "product/**",
    "quizzes/**",
    "outcome-tony-ai/**",
    // affectUI source is installed as-is. Do not rewrite it to satisfy lint rules.
    "src/components/ui/**",
  ]),
]);

export default eslintConfig;
