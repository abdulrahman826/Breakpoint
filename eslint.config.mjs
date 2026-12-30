import ts from "typescript-eslint";
import js from "@eslint/js";
export default ts.config(js.configs.recommended, ...ts.configs.recommended, {
  files: ["src/**/*.ts"],
  rules: { "no-empty": ["error", { allowEmptyCatch: true }] },
});
