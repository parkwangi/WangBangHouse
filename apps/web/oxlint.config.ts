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
  overrides: [
    {
      // Replace this native confirmation with AlertDialog when destructive
      // schedule actions receive their dedicated interaction pass.
      files: ['src/app/(main)/wedding/plan/_components/task-dialog.tsx'],
      rules: {
        'no-alert': 'off',
      },
    },
  ],
});
