import { defineConfig } from 'eslint/config';

import configs from '@repo/eslint-config';
import { createImportResolver } from '@repo/eslint-config/resolver';

export default defineConfig(configs.next, {
  settings: {
    'better-tailwindcss': {
      entryPoint: './src/app/globals.css',
    },
    'import-x/resolver-next': createImportResolver({
      project: './tsconfig.json',
    }),
  },
});
