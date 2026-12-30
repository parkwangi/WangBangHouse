import type { TypeScriptResolverOptions } from 'eslint-import-resolver-typescript';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importPlugin, { createNodeResolver } from 'eslint-plugin-import-x';
import { defineConfig } from 'eslint/config';

// The import-x rule surface moved to oxlint (#1116, ADR 0015). Only the
// residual rules oxlint does not implement remain below.
export default defineConfig({
  files: ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx'],
  plugins: {
    import: importPlugin,
  },
  rules: {
    /**
     * Disallow the use of extraneous packages.
     *
     * Stays in ESLint: oxlint does not implement it.
     *
     * 🚫 Not fixable - https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-extraneous-dependencies.md
     */
    'import-x/no-extraneous-dependencies': ['error', { includeTypes: true }],
    /**
     * Disallow importing packages through relative paths.
     *
     * Stays in ESLint: oxlint does not implement it.
     *
     * 🚫 Not fixable - https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-relative-packages.md
     */
    'import-x/no-relative-packages': 'warn',
    /**
     * Ensures that there are no useless path segments.
     *
     * Stays in ESLint: oxlint does not implement it.
     *
     * 🔧 Fixable - https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-useless-path-segments.md
     */
    'import-x/no-useless-path-segments': 'error',
  },
});

export function createImportResolver(options: TypeScriptResolverOptions) {
  return [createTypeScriptImportResolver(options), createNodeResolver()];
}
