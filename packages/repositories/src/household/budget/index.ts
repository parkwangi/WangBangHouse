import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { Budget } from '@repo/api/household/budget';
import { budgetFileSchema } from '@repo/api/household/budget';

export function createBudgetRepository(filePath: string) {
  let pending = Promise.resolve();
  async function read() {
    let content: string;
    try {
      content = await readFile(filePath, 'utf8');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
        return null;
      throw error;
    }
    return budgetFileSchema.parse(JSON.parse(content)).budget;
  }

  async function write(input: Budget) {
    const file = budgetFileSchema.parse({ version: 1, budget: input });
    // Refuse to replace a damaged file even if the editor was opened before it changed.
    await read();
    await mkdir(path.dirname(filePath), { recursive: true });
    const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporaryPath, `${JSON.stringify(file, null, 2)}\n`, {
        mode: 0o600,
      });
      await rename(temporaryPath, filePath);
    } catch (error) {
      await unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
    return file.budget;
  }
  return {
    read,
    save: (input: Budget) => {
      const result = pending.then(() => write(input));
      pending = result.then(
        () => undefined,
        () => undefined,
      );
      return result;
    },
  };
}
export const householdBudget = createBudgetRepository(
  path.join(process.cwd(), 'storage', 'local', 'household-budget.json'),
);
