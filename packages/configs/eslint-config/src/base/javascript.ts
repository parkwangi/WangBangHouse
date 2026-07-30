import path from 'node:path';
import { includeIgnoreFile } from '@eslint/compat';
import { createNodeResolver } from 'eslint-plugin-import-x';
import { defineConfig } from 'eslint/config';

import comments from './comments.ts';
import esImport from './import.ts';

// Core JS rules — eslint recommended plus the @vercel/style-guide-era groups —
// moved to oxlint (#1114, ADR 0015), followed by the unicorn pair (#1116).
// Only the residual rules oxlint cannot run remain below. The two @stylistic
// plugin rules that rode along (no-floating-decimal, new-parens) were deleted
// as dead — eslint-config-prettier, which every exported config ends with,
// turned them off.
export default defineConfig(
  includeIgnoreFile(
    path.join(import.meta.dirname, '../../../../../.gitignore'),
  ),
  { ignores: ['**/*.config.*'] },
  {
    files: ['**/*.js', '**/*.ts', '**/*.tsx'],
    extends: [comments, esImport],
    rules: {
      /**
       * Require camel case names.
       *
       * Stays in ESLint: oxlint deliberately does not implement it (superseded
       * by typescript-eslint's naming-convention, which oxlint lacks too).
       *
       * 🚫 Not fixable - https://eslint.org/docs/rules/camelcase
       */
      camelcase: [
        'error',
        {
          allow: ['^UNSAFE_'],
          ignoreDestructuring: false,
          properties: 'never',
        },
      ],
      /**
       * Disallow initializing variables to `undefined`.
       *
       * Stays in ESLint: oxlint does not implement it (oxc #6456 points to
       * `unicorn/no-useless-undefined`, a different rule).
       *
       * 🔧 Fixable - https://eslint.org/docs/rules/no-undef-init
       */
      'no-undef-init': 'warn',
    },
    settings: {
      'import-x/resolver-next': [createNodeResolver()],
    },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
    },
  },
);
