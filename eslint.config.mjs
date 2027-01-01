import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["dist", "node_modules", "coverage"],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    // The offline worker runs outside the page, with its own globals. The build adds the first two.
    files: ["web/offline/worker.js"],
    languageOptions: {
      globals: {
        FILES: "readonly",
        VERSION: "readonly",
        Request: "readonly",
        URL: "readonly",
        caches: "readonly",
        fetch: "readonly",
        self: "readonly",
        setTimeout: "readonly",
      },
    },
  },
);
