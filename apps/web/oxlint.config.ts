import { defineConfig } from 'oxlint';

import base from '@repo/oxlint-config/base';
import next from '@repo/oxlint-config/next';
import react from '@repo/oxlint-config/react';

export default defineConfig({
  extends: [base, react, next],
  ignorePatterns: ['**/*.config.*'],
  rules: {
    // React DayPicker intentionally accepts component factories through its
    // `components` prop; keep nested component declarations forbidden
    // everywhere else.
    'react/no-unstable-nested-components': [
      'error',
      {
        allowAsProps: true,
      },
    ],
  },
});
