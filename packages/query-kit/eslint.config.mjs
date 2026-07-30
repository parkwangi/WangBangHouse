import { defineConfig } from 'eslint/config';

import library from '@repo/eslint-config/library';
import { createImportResolver } from '@repo/eslint-config/resolver';

export default defineConfig(library, {
  settings: {
    'import-x/resolver-next': createImportResolver({
      project: './tsconfig.json',
    }),
  },
});
