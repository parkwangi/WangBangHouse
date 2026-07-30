import { defineConfig } from 'oxlint';

import base from '@repo/oxlint-config/base';
import react from '@repo/oxlint-config/react';

export default defineConfig({
  extends: [base, react],
  ignorePatterns: ['**/*.config.*'],
  rules: {
    'react/only-export-components': [
      'warn',
      {
        allowConstantExport: true,
        allowExportNames: ['buttonVariants'],
      },
    ],
  },
});
