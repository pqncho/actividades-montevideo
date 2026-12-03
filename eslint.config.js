
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: {
      globals: globals.browser,
    },
  },

  tseslint.configs.recommended,

  {
    files: ["src/**/*.ts", "test/**/*.ts"],

    rules: {
      // COMPLEJIDAD Y MANTENIBILIDAD
      complexity: ["warn", { max: 20 }],
      "max-depth": ["warn", 4],
      "max-lines-per-function": [
        "warn",
        {
          max: 80,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
      "max-params": ["warn", 5],

      // BUENAS PRÁCTICAS
      "prefer-const": "error",
      "no-var": "error",
      eqeqeq: ["error", "always"],
      "no-console": "warn",
      "no-param-reassign": "error",
      "no-shadow": "error",
      "prefer-template": "error",

      // VARIABLES NO UTILIZADAS (TYPESCRIPT)
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
        },
      ],

      // INTERFAZ DE USUARIO
      "no-alert": "error",
    },
  },
]);
