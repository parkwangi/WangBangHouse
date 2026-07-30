import { defineConfig } from 'eslint/config';

import configs from '@repo/eslint-config';
import { createImportResolver } from '@repo/eslint-config/resolver';

export default defineConfig(
  configs.next,
  {
    settings: {
      'better-tailwindcss': {
        entryPoint: './src/app/globals.css',
      },
      'import-x/resolver-next': createImportResolver({
        project: './tsconfig.app.json',
      }),
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@repo/repositories', '@repo/repositories/*'],
              message:
                'Call a feature module in src/application instead of importing persistence from the app transport or UI layer.',
            },
          ],
        },
      ],
    },
  },
);
