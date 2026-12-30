import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();

const requiredFiles = [
  'AGENTS.md',
  'ARCHITECTURE.md',
  'CONTEXT.md',
  'docs/index.md',
  'docs/FRONTEND.md',
  'docs/QUALITY_SCORE.md',
  'docs/RELIABILITY.md',
  'docs/SECURITY.md',
  'docs/ai-harness/project-map.md',
  'docs/ai-harness/task-template.md',
  'docs/design-docs/index.md',
  'docs/design-docs/core-beliefs.md',
  'docs/product-specs/index.md',
  'docs/product-specs/household-ledger.md',
  'docs/product-specs/household-calendar.md',
  'docs/exec-plans/README.md',
  'docs/exec-plans/active/README.md',
  'docs/exec-plans/completed/README.md',
  'docs/exec-plans/tech-debt-tracker.md',
];

const errors = [];

for (const file of requiredFiles) {
  if (!existsSync(path.join(root, file))) {
    errors.push(`Missing required harness file: ${file}`);
  }
}

const markdownFiles = [];

function collectMarkdownFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') {
        continue;
      }

      collectMarkdownFiles(fullPath);
      continue;
    }

    if (entry.isFile() && entry.name.endsWith('.md')) {
      markdownFiles.push(fullPath);
    }
  }
}

collectMarkdownFiles(root);

const markdownLinkPattern = /\[[^\]]+\]\(([^)]+)\)/g;

for (const file of markdownFiles) {
  const content = readFileSync(file, 'utf8');
  const relativeFile = path.relative(root, file);

  for (const match of content.matchAll(markdownLinkPattern)) {
    const target = match[1];

    if (
      target.startsWith('http://') ||
      target.startsWith('https://') ||
      target.startsWith('mailto:') ||
      target.startsWith('#')
    ) {
      continue;
    }

    const targetWithoutAnchor = target.split('#')[0];

    if (!targetWithoutAnchor) {
      continue;
    }

    const resolvedTarget = path.resolve(
      path.dirname(file),
      targetWithoutAnchor,
    );

    if (!resolvedTarget.startsWith(root)) {
      errors.push(`${relativeFile}: link escapes repository: ${target}`);
      continue;
    }

    if (!existsSync(resolvedTarget)) {
      errors.push(`${relativeFile}: broken markdown link: ${target}`);
    }
  }
}

const agentsContent = readFileSync(path.join(root, 'AGENTS.md'), 'utf8');

for (const requiredLink of [
  'ARCHITECTURE.md',
  'docs/index.md',
  'docs/ai-harness/project-map.md',
  'docs/product-specs/index.md',
]) {
  if (!agentsContent.includes(requiredLink)) {
    errors.push(`AGENTS.md must link to ${requiredLink}`);
  }
}

if (errors.length > 0) {
  console.error('Harness documentation check failed:');

  for (const error of errors) {
    console.error(`- ${error}`);
  }

  process.exit(1);
}

console.log(
  `Harness documentation check passed (${markdownFiles.length} markdown files).`,
);
