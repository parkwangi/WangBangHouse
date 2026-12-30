import prettier from 'eslint-config-prettier/flat';
import { defineConfig } from 'eslint/config';

import javascript from './base/javascript.ts';
import react from './base/react.ts';
import tailwind from './base/tailwind.ts';
import turbo from './base/turbo.ts';
import typescript from './base/typescript.ts';

export default defineConfig(
  javascript,
  typescript,
  react,
  tailwind,
  turbo,
  prettier,
);
