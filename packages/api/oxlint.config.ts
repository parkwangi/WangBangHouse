import { defineConfig } from 'oxlint';

import base from '@repo/oxlint-config/base';

export default defineConfig({
  extends: [base],
  ignorePatterns: ['**/*.config.*'],
  overrides: [
    {
      // tsgolint narrows Object.entries(payload) values too aggressively for
      // Zod preprocess output; the runtime guard intentionally omits optional
      // undefined fields from multipart form data.
      files: ['src/wedding/budget/index.ts'],
      rules: {
        'typescript/no-unnecessary-condition': 'off',
      },
    },
  ],
});
