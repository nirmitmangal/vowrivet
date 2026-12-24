import ts from "typescript-eslint";
export default [
  {
    ignores: [
      "dist/**",
      "vendor/**",
      "public/**",
      "node_modules/**",
      "test-results/**",
      "playwright-report/**",
      ".vrtemp/**",
      "networks/generated-*/**",
      "VowRivet-stage6/**",
    ],
  },
  ...ts.configs.recommended,
  {
    files: ["scripts/*.mjs"],
    rules: {
      "no-unused-vars": "error",
      "no-unreachable": "error",
      "no-undef": "off",
    },
  },
];
