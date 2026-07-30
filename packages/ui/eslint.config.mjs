import { defineConfig } from 'eslint/config';

import react from '@repo/eslint-config/react';
import { createImportResolver } from '@repo/eslint-config/resolver';

export default defineConfig(react, {
  settings: {
    'better-tailwindcss': {
      entryPoint: './src/styles/globals.css',
    },
    'import-x/resolver-next': createImportResolver({
      project: './tsconfig.json',
    }),
  },
});
