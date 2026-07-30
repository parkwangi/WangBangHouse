import tsdoc from 'eslint-plugin-tsdoc';
import { defineConfig } from 'eslint/config';

// Stays in ESLint: oxlint does not implement TSDoc syntax checking.
export default defineConfig({
  plugins: {
    tsdoc,
  },
  rules: {
    /**
     * Require TSDoc comments conform to the TSDoc specification.
     *
     * 🚫 Not fixable - https://github.com/microsoft/tsdoc/tree/master/eslint-plugin
     */
    'tsdoc/syntax': 'error',
  },
});
